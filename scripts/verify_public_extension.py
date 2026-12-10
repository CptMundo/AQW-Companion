#!/usr/bin/env python3
"""Fail closed on unexpected release ZIP entries, permission drift and missing resources."""
import hashlib
import json
import pathlib
import stat
import zipfile

# Explicit public distribution surface, reviewed against the previously tested package.
# Adding a legitimate new extension asset requires an intentional update here.
PUBLIC_FILES = frozenset("""
README.md account-bridge.js account-capture.js account-page.js account-permission.js
account-popup.js badge-bridge.js badge-capture.js boost-index.json bridge.js
category-icons.png companion-theme.js hub-recipes.json
image_2026-11-24_232002011.png manifest.json mini-popup.js mini-tracker.js
popup.html popup.js progress-capture.js prometheus-helm.svg quick-start.html
quick-start.md sync.js theme-sync.js unified-sync.js wiki-boosts.js wiki-directory.js
wiki-first-paint.js wiki-items.js wiki-list-ownership.js wiki-materials.js
wiki-navigation.js wiki-collections.js wiki-quest-shop.js wiki-theme.js wishlist-link.js wishlist-queue.js
worker.js icons/icon16.png icons/icon32.png icons/icon48.png icons/icon128.png icons/store128.png
guide-images/appearance.png guide-images/sync.png guide-images/tracker.png
""".split()) | frozenset(
    'guide-images/guide-' + name + '.png' for name in
    'tour popup-home popup-settings home wishlist quests ultras builds story badges explore inventory stats wiki'.split()
)
SITE = 'https://cptmundo.github.io/AQW-Companion/'
WIKI = 'https://aqwwiki.wikidot.com/*'
CONTENT_SCOPES = {SITE, SITE + 'index.html', SITE + 'extension-connect.html', WIKI}

def require(condition, message):
    if not condition:
        raise ValueError(message)

def check_manifest(manifest, names):
    require(manifest.get('manifest_version') == 3, 'Unexpected manifest version')
    require(set(manifest.get('permissions', [])) == {'storage', 'activeTab', 'scripting'},
            'Required permissions changed; review before packaging')
    require(set(manifest.get('optional_host_permissions', [])) == {'https://account.aq.com/*'},
            'Optional host permissions changed; review before packaging')
    for key in ('host_permissions', 'optional_permissions'):
        require(not manifest.get(key), 'Unexpected permission scope: ' + key)
    for key in ('externally_connectable', 'content_security_policy', 'sandbox', 'declarative_net_request'):
        require(key not in manifest, 'Unexpected manifest capability: ' + key)
    references = set(manifest.get('icons', {}).values())
    action = manifest['action']
    references.add(action['default_popup'])
    references.update(action.get('default_icon', {}).values())
    references.add(manifest['background']['service_worker'])
    scopes = set()
    for script in manifest['content_scripts']:
        matches = set(script['matches'])
        require(matches and matches <= CONTENT_SCOPES, 'Unexpected content script scope')
        require(not script.get('all_frames') and not script.get('match_about_blank')
                and not script.get('match_origin_as_fallback'), 'Unexpected frame access')
        scopes.update(matches)
        references.update(script.get('js', []))
        references.update(script.get('css', []))
    require(scopes == CONTENT_SCOPES, 'Expected content script scope missing')
    for resource in manifest.get('web_accessible_resources', []):
        require(set(resource.get('matches', [])) == {WIKI} and not resource.get('extension_ids'),
                'Unexpected web-accessible resource scope')
        references.update(resource['resources'])
    require(references <= names, 'Missing or nonliteral manifest resources: ' + str(sorted(references - names)))

def verify_package(zip_path, extension_root, checksum_path):
    zip_path, extension_root, checksum_path = map(pathlib.Path, (zip_path, extension_root, checksum_path))
    digest = hashlib.sha256(zip_path.read_bytes()).hexdigest()
    require(checksum_path.read_text(encoding='utf-8').split() == [digest, zip_path.name],
            'ZIP checksum or filename mismatch')
    with zipfile.ZipFile(zip_path) as archive:
        entries = archive.infolist()
        names = {entry.filename for entry in entries}
        require(len(names) == len(entries), 'Duplicate ZIP entries')
        require(names == PUBLIC_FILES, 'Package allowlist mismatch; unexpected: ' + str(sorted(names - PUBLIC_FILES))
                + '; missing: ' + str(sorted(PUBLIC_FILES - names)))
        for entry in entries:
            mode = entry.external_attr >> 16
            require(not entry.is_dir() and not stat.S_ISLNK(mode) and not entry.flag_bits & 1,
                    'Directory, symlink or encrypted entry: ' + entry.filename)
            source = extension_root / entry.filename
            require(source.is_file() and not source.is_symlink()
                    and source.resolve().is_relative_to(extension_root.resolve()),
                    'Unsafe or missing source: ' + entry.filename)
            require(archive.read(entry) == source.read_bytes(), 'Stale or changed packaged file: ' + entry.filename)
        require(archive.testzip() is None, 'Corrupt ZIP')
        check_manifest(json.loads(archive.read('manifest.json')), names)
    return {'sha256': digest, 'files': len(names), 'bytes': zip_path.stat().st_size}

if __name__ == '__main__':
    root = pathlib.Path(__file__).resolve().parents[1]
    result = verify_package(root/'downloads/AQW_Companion.zip', root/'extension',
                            root/'downloads/AQW_Companion.sha256')
    print('PACKAGE_INTEGRITY ' + json.dumps(result, sort_keys=True))
