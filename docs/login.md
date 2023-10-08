# LOGIN session

* represents authenticated interaction with a web application
* allows for `browser` session to extend beyond period of time where `user` has "logged in"

## Use Cases

* unclear what the actual use case in for a LOGIN `session`
* some value to knowing who is "logged in" to an application
    * could instead track LOGIN events
	* could instead track who is actively using the application
	    * typically implemented as active WEBSOCKET `session`s

### Possible Deprecation

* due to the challenges with determining when a LOGIN `session` ends
    * outside of explicit logout
* no established use case

## Multiple Concurrent Logins

* applications must choose whether or not to support multiple concurrent browser windows associated to the same user
* what this is really referring to is "multiple concurrent authenticated BROWSER `session`s"
* see BROWSER `session` documentation for more

## Hierarchy

* parent is always a BROWSER `session`
* no know use case for child `session`s

## Lifecycle

### Initiation

* explcitly through `login` event

### Ending

* the challenge here is that LOGIN is parented by a BROWSER `session`
    * BROWSER `session`s end when the underlying persistence mechanism (typically `cookie`) is deleted or expired
	* only way to handle this is to have some "external" mechanism that ends the LOGIN session
* can be ended explicitly ended through a "logout" mechanism

## Persistence

* typically through database (DynamoDB)

## Events

* `login`
* `logout`
