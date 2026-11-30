#!/usr/bin/env python3
import hashlib
import json
import pathlib
import tempfile
import unittest
import warnings
import zipfile
from verify_public_extension import PUBLIC_FILES, verify_package

ROOT = pathlib.Path(__file__).resolve().parents[1]

class PublicPackageTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = pathlib.Path(self.tmp.name)
        self.ext = self.root/'extension'
        self.zip = self.root/'AQW_Companion.zip'
        self.sha = self.root/'AQW_Companion.sha256'
        for name in PUBLIC_FILES:
            path = self.ext/name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes((ROOT/'extension/manifest.json').read_bytes() if name == 'manifest.json' else name.encode())
    def make_zip(self, *, omit=None, extra=None, duplicate=None):
        with zipfile.ZipFile(self.zip, 'w') as z:
            for name in sorted(PUBLIC_FILES - ({omit} if omit else set())):
                z.write(self.ext/name, name)
            if extra:
                z.writestr(extra, 'synthetic unexpected content')
            if duplicate:
                with warnings.catch_warnings():
                    warnings.simplefilter('ignore', UserWarning)
                    z.write(self.ext/duplicate, duplicate)
        self.sha.write_text(hashlib.sha256(self.zip.read_bytes()).hexdigest()+'  '+self.zip.name+'\n')
    def verify(self):
        return verify_package(self.zip, self.ext, self.sha)
    def alter_manifest(self, mutate):
        path = self.ext/'manifest.json'
        data = json.loads(path.read_text())
        mutate(data)
        path.write_text(json.dumps(data))
        self.make_zip()
    def test_valid(self):
        self.make_zip()
        self.assertEqual(self.verify()['files'], len(PUBLIC_FILES))
    def test_extra(self):
        self.make_zip(extra='Account_Backup.json')
        with self.assertRaisesRegex(ValueError, 'allowlist mismatch'):
            self.verify()
    def test_traversal(self):
        self.make_zip(extra='../outside.js')
        with self.assertRaisesRegex(ValueError, 'allowlist mismatch'):
            self.verify()
    def test_missing(self):
        self.make_zip(omit='worker.js')
        with self.assertRaisesRegex(ValueError, 'allowlist mismatch'):
            self.verify()
    def test_duplicate(self):
        self.make_zip(duplicate='manifest.json')
        with self.assertRaisesRegex(ValueError, 'Duplicate'):
            self.verify()
    def test_stale(self):
        self.make_zip()
        (self.ext/'worker.js').write_text('different source')
        with self.assertRaisesRegex(ValueError, 'Stale'):
            self.verify()
    def test_checksum(self):
        self.make_zip()
        self.sha.write_text('0'*64+'  '+self.zip.name+'\n')
        with self.assertRaisesRegex(ValueError, 'checksum'):
            self.verify()
    def test_permissions(self):
        self.alter_manifest(lambda m:m['permissions'].append('tabs'))
        with self.assertRaisesRegex(ValueError, 'Required permissions'):
            self.verify()
    def test_host_scope(self):
        self.alter_manifest(lambda m:m.update(host_permissions=['<all_urls>']))
        with self.assertRaisesRegex(ValueError, 'permission scope'):
            self.verify()
    def test_content_scope(self):
        self.alter_manifest(lambda m:m['content_scripts'][0]['matches'].append('https://example.com/*'))
        with self.assertRaisesRegex(ValueError, 'content script scope'):
            self.verify()
    def test_manifest_resource(self):
        self.alter_manifest(lambda m:m['background'].update(service_worker='not-packaged.js'))
        with self.assertRaisesRegex(ValueError, 'manifest resources'):
            self.verify()

if __name__ == '__main__':
    unittest.main()
