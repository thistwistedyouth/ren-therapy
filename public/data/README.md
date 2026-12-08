# The data folder

The server makes its database here, by itself, the first time it is needed (leg 4). No database file is ever put in the repo, and the upload never touches what the server makes.

The file beside this one (`.htaccess`) refuses every request, so nothing in this folder can be opened from the web. Only the machine's own server scripts read it.
