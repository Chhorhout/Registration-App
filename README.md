# Simple User Registration App

A registration form with file upload built with Express, Handlebars, and Tailwind CSS.

## Setup

```bash
npm install
npm start
```

Server runs at http://localhost:3000

## Features

- **GET /register** - Registration form with Full Name, Email, Course Track, Profile Picture
- **POST /register** - Handles form submission, validates file upload, saves to `./public/uploads`
- **Profile page** - Displays welcome message, registration summary, and uploaded photo
