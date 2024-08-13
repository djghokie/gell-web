# WEBSOCKET session

* represents a websocket connection between browser and web application backend

## Use Cases

* maintain reference to server-side websocket connection for message broadcasting
* query "connected" or "online" users

## Cardinality

* applications must allow/restrict multiple websocket connections by design
* various strategies implemented in this package

## Hierarchy

* parent is always a BROWSER `session`
* no know use case for child `session`s

## Lifecycle

1. `connect`
1. `authorize`
1. `send`/`receive` zero or more messages
1. `disconnect`

### Initiation

* server side `connect` event

### Ending

* server side `disconnect`

## Persistence

* typically through database (DynamoDB)

## Events

* `connect`
* `disconnect`
