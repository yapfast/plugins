what this adds or changes, in a line or two:

original it ports, if any (name, client, link, licence):

where the source is (src/ in the package, or the repo and the exact commit):

the checks. tick what is true, and say what isn't:

1. [ ] packages/NAME/ has the manifest, plugin.wasm, icon.webp (128x128, 24 KiB at most), README.md, port.json and LICENSE
2. [ ] the licence is osi and written as spdx in the manifest, and the licence text is in the package
3. [ ] credits are complete: every original with its authors, a link and its licence, in port.json and the readme
4. [ ] every permission and network host is used, and the readme says why. no bare `*` host
5. [ ] the source is readable and builds to the plugin.wasm in this pull request
6. [ ] it loads in yapfast and does what the readme says (yport-check / yplug if you have them)
7. [ ] it follows the theme and looks like yapfast's own ui, nothing hard-coded
8. [ ] it does not touch the token, rewrite network traffic or fake nitro, and yapfast doesn't already do it
9. [ ] i did not edit plugins/, icons/, index.json or catalog.json, the maintainer pins them

anything a reviewer should look at twice:
