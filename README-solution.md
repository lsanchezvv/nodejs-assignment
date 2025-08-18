# Solution Overview

Packages and prices have been separated into their own tables for better normalization.
This design allows:

- More flexibility when handling prices.
- Support for historical pricing.
- Assigning package prices to specific municipalities while still allowing generic (non-municipality) prices.

For prices, I’ve assumed the system supports generic pricing — meaning we can create a package price without specifying a municipality.

## API Endpoints
### Prices
- Get current price for a package (optional municipality filter)
```
GET /api/prices/:packageId?municipality={municipality}
```

- Get price history for a package in a given year
```
GET /api/prices/:packageId/:year
```

- Get price history for a package in a given year and municipality
```
GET /api/prices/:packageId/:year/:municipality
```

- Create a new package price
```
POST /api/prices
body: { packageId: number, priceCents: number, municipality?: string | null }
```
### Packages
- Get all available packages
```
GET /api/packages
```

- Create a new package
```
POST /api/packages
body: { name: string }
```

## cURL Examples

### Packages:
- Create a new package:
```
curl -X POST "http://localhost:3000/api/packages/" \                   
  -H "Content-Type: application/json" \
  -d '{"name": "Standard" }'
```

- Get all available packages
```
curl -X GET "http://localhost:3000/api/packages"  
```

### Prices:
- Get generic package price:
```
curl -X GET "http://localhost:3000/api/prices/1"
```

- Get package price for a municipality:
```
curl -X GET "http://localhost:3000/api/prices/1?municipality=stockholm"
```

- Get package price history
```
curl -X GET "http://localhost:3000/api/prices/1/2025"
```

- Create or update package price
```
curl -X POST "http://localhost:3000/api/prices" \                      
  -H "Content-Type: application/json" \
  -d '{"priceCents": 135002, "municipality": null, "packageId": 1}'
```
