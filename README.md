# Veryable operator schedules

Run from the project root with Node 24 (tested on Linux with Node 24.22.3 and npm 11.19.1).

```sh
npm ci
npm test
node app.js
```

Use `npm ci` to install the pinned dependencies without rewriting the starter lockfile.
The original `npm install` command also works.

The server initializes SQLite before listening on port 3000. The default database is
`./store.db`. Set `DB_PATH` or `PORT` to override these defaults. Tests start their own
servers on ephemeral ports with temporary databases.

## Try it

In another terminal, run this example in a POSIX shell. Each run creates a fresh operator
and uses the returned IDs, so it also works with an existing database.

```sh
node --input-type=module <<'NODE'
const base = 'http://localhost:3000';
async function post(path, data) {
  const r = await fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (r.status !== 201) throw Error(await r.text());
  return r.json();
}
const operator = await post('/operators', {
  firstName: 'Zak', lastName: 'Millar'
});
const business = await post('/businesses', {
  name: 'Tesla', addressLine1: '123 Industrial Drive',
  city: 'Dallas', state: 'TX', zip: '07501'
});
await post('/ops', {
  operatorId: operator.id, businessId: business.id,
  title: 'Replacing Tires', pay: 105.50,
  startTime: '2026-12-21 10:00:00',
  endTime: '2026-12-21 15:55:00'
});
const r = await fetch(base + '/operators/' + operator.id + '/schedules');
if (r.status !== 200) throw Error(await r.text());
console.log(JSON.stringify(await r.json(), null, 2));
NODE
```

Expected response

```json
[
  {
    "businessName": "Tesla",
    "opTitle": "Replacing Tires",
    "pay": 105.5,
    "startTime": "2026-12-21 10:00:00",
    "endTime": "2026-12-21 15:55:00",
    "addressLine1": "123 Industrial Drive",
    "addressLine2": null,
    "city": "Dallas",
    "state": "TX",
    "zip": "07501"
  }
]
```

## API decisions

Send a JSON object with `Content-Type: application/json`. Each successful POST returns
201 and the saved resource with its generated `id` and UTC `createdAt`. Extra input
fields are ignored.

- `POST /operators` requires a nonblank `lastName`. The optional `firstName` can
  be omitted or null. Both names are trimmed and must be nonblank text when supplied
  as strings.
- `GET /operators/:operatorId` and the schedule route require a positive safe integer
  ID. Malformed IDs return 400 and unknown operators return 404.
- `POST /businesses` requires nonblank strings for `name`, `addressLine1`, `city`, `state`
  and `zip`. Supply `addressLine2` as nonblank text, null or omit it. ZIP stays text.
- `POST /ops` requires positive integer `operatorId` and `businessId` references,
  a nonblank `title`, numeric `pay`, `startTime` and `endTime`. Pay is the total in
  dollars, nonnegative with up to two decimal places, stored as integer cents.
  Times use local worksite time in `YYYY-MM-DD HH:mm:ss`. This implementation interprets
  one day as a single calendar date with the end strictly after the start. Overlaps are allowed.
- `GET /operators/:operatorId/schedules` returns 200 and all past, active and future
  assignments sorted by local start time and then job ID. An existing operator with
  no jobs gets `[]`. Schedules join jobs with the current business name and single
  worksite, so future address edits would affect history. The ID filters results.
  This local exercise has no access controls.

Errors use `{"error":"Operator not found"}`. Invalid data returns 400, unknown
operators or businesses return 404, oversized bodies return 413, unsupported media
types return 415 and unexpected failures return 500.

The original assignment follows.

---

# Set Up

## Install Dependencies
Run `npm install` to install dependencies.

## Running Local Server
Run `node app.js` to run the local server. Note that you will have to kill the server and run it again after making code level changes.

## Understand SQlite Use
To reduce the complexity of this project, we have implemented the use of SQlite. SQlite fits really well here because it removes the complexity of client server as it simply becomes embedded in the program. 

With the help of the logic in the `/db` directory, we seed and persit data to a local file (store.db). 

Everytime the local server runs, it completes a seeding step. This seeding step orchestrated in `db/seed.js` and invoked in `app.js` mainly takes care of creating the database tables required for this application to function.

## Development Tools
This README makes the assumption that you are going to use `curl` to test your endpoints. This is not a constraint as you are welcome to use any other API testing clients like Postman.

We do not think you will need it, but if you need to visualize the items in the datastore, you may use DB Browser for SQlite or any other tools out there.

You are welcome, but are not required to improve the development process of this project by adding things like nodemon or custom npm scripts.

# Application Design

## Operators
Veryable defines an operator as an individual who works on a job opportunity. Below is how this project describes the operator resource.

```JSON
{
    "id": 60
    , "firstName": "Zak"
    , "lastName": "Millar"
    , "createdAt": "2021-10-21 15:53:31"
}
```

In this project, we have already defined and created the operators collection. It supports two endpoints described below. We encourage you to refer to it when creating new collections.

### **GET /operators/{operatorId}**
This is used to fetch an individual operator given their ID.

```BASH
curl --request GET 'http://localhost:3000/operators/8'
```

### **POST /operators**
This is used to create a new operator.

```BASH
curl --request POST 'http://localhost:3000/operators' \
    --header 'Content-Type: application/json' \
    --data-raw '{
        "firstName": "Zak"
        , "lastName": "Millar"
    }'
```

## Businesses
Veryable defines a business as an entity that creates job opportunities for operators. Operators interact directly with businesses as they attend those job opportunities.

We expect this resource to have an identifier as suggested below. We also expect this resource to have useful and relevant business attributes. Reference the [schedule](#Schedules) portion for information that could potentially be useful for an operator who wants to see their upcoming work.

>TODO: Define and create this collection.

>TODO: Create seeding for the corresponding database table in the `db/seed.js` file.

```JSON
{
    "id": 14
    ...
}
```

### **POST /businesses**
>TODO: Create an endpoint to create a business.

```BASH
curl --request POST 'http://localhost:3000/businesses' \
    --header 'Content-Type: application/json' \
    --data-raw '{
        ...
    }'
```

## Ops
Opportunities or Ops for short are jobs created by businesses and performed by operators. As a resource, it has the necessary attributes to describe a job that will be performed in one day. 

Below, you will see a skeleton and initial suggestions of what the Op resource should look like. Like the businesses collection, feel free to reference the [schedule](#Schedules) portion to help determine the appropriate attributes of this resource.

>TODO: Define and create this collection.

>TODO: Create seeding for the corresponding database table in the `db/seed.js` file.

```JSON
{
    "id": 14
    , "operatorId": 60
    , "businessId": 14
    ...
}
```

### **POST /ops**
>TODO: Create an endpoint to create an op.

```BASH
curl --request POST 'http://localhost:3000/ops' \
    --header 'Content-Type: application/json' \
    --data-raw '{
        "operatorId": 60
        , "businessId": 14
    }'
```

## Schedules
The schedules collection is a bit different from the collections above. This one aggregates data for a bigger purpose. We need to help operators visualize what, where, and when they are going to be working.

### GET **operators/128/schedules**
In the path above, 128 is an example of an operator ID
>TODO: create an endpoint to fetch an operator's schedule. The endpoint should respond with an array of elements defined as what's below.

```JSON
[
    {
        "businessName": "Tesla"
        , "opTitle": "Replacing Tires"
        , "pay": 200.00
        , "startTime": "2021-10-21 10:00:00"
        , "endTime": "2021-10-21 15:55:00"
        , "addressLine1": "Something"
        , "addressLine2": "Line 2"
        , "city": "Dallas"
        , "state": "TX"
        , "zip": "7000"
    }
    , {
        "businessName": "Goodwill"
        , "opTitle": "Moving boxes of clothes"
        , "pay": 105.50
        , "startTime": "2021-10-22 10:00:00"
        , "endTime": "2021-10-22 15:55:00"
        , "addressLine1": "Something"
        , "addressLine2": "Line 2"
        , "city": "Irving"
        , "state": "TX"
        , "zip": "7000"
    }
]
```

# Vocabulary
Collection
: A directory that contains all things related to a particular resource. In our case, a resource is something that can be stored as a row in a database, or as a result of an algorithm. For example, an **operator** is a resource, and the directory that has everything **operator** related is labeled **operators**