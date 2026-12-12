# not listed

what is in the ports repo or on the list and is not in this catalog, and why.

## needs more than yapfast has

every plugin here was checked against yapfast's plugin system at 269bc8f30. none of the ports needs anything newer, so nothing is out for that reason yet. a plugin that needs an api that is not in the app at the time stays out until it is.

not built, because the api is missing: show all voice, collapse panels, shortcut screenshare screen.

## not built on purpose

silent typing, vc panel settings, no blocked messages, user notes, channels preview, mic loopback tester, direct file download and frequent quick switcher: yapfast does these itself now.

betterinvites: not ported. it does what the invite cards plugin does (my pull request #342 to yapfast), which is in.

## never

anything that reads or sends the account token, rewrites network traffic, or sends fake nitro (the receiving side, Fake Nitro, which only shows what others send, is listed).
