# BROWSER session

* maintains state for `user` and application over a period of time
* persistence is typically cookie based

## Multiple Concurrent Sessions

* applications must choose whether or not to support multiple concurrent browser windows associated to the same user
* handle case where multiple browser windows/tabs are using the same browser session
* typically problems would arise when there are multiple concurrent WEBSOCKET `session`s

## Hierarchy

* ...

## Lifecycle

* ...

### Initiation

* ...

### Ending

* can be ended explicitly
    * typically through a "logout" mechanism
* implicitly
    * session expiration
	* browser window closing

## Persistence

* typically persisted with browser cookies (see `gell-cookie`)
* can optionally be persisted in a database (DynamoDB)
    * reference to `session` persisted with cookie