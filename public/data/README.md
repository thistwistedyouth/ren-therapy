# The data folder

The server makes its database here (`qrious-fruity.sqlite`), by itself, the first time it is needed (leg 4). The salt for the rate limit is made by the server too and kept inside that database, never in the repo. No database file is ever put in the repo, and the upload never touches what the server makes.

The file beside this one (`.htaccess`) refuses every request, so nothing in this folder can be opened from the web. Only the site's own server scripts read it.
