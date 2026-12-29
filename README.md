# envguard

Zero-dependency CLI tool and Node.js library to validate `.env` files, enforce variable types, sync missing keys, and warn about `.gitignore` secret leaks.

## Why envguard?
Broken deployments caused by missing or mistyped environment variables are frustratingly common. `envguard` uses inline annotations inside your existing `.env.example` file—no extra config files required.

## Features
- **Schema & Type Validation:** Supports `@required`, `@type:number`, `@type:boolean`, and `@type:url`.
- **Auto-Sync:** Append missing keys from `.env.example` to `.env` with `--sync`.
- **Secret Leak Check:** Warns if `.env` is missing from `.gitignore`.
- **CI/CD Ready:** Use `--strict` to fail builds automatically on any mismatch.

## Example `.env.example`
```env
PORT=3000 # @required @type:number
API_URL=[https://api.example.com](https://api.example.com) # @required @type:url
DEBUG=false # @type:boolean
