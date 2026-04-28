# Food Delivery Web App - Frontend Only

A complete food delivery web application built with React.js and Tailwind CSS. This is a frontend-only project with no backend, using mock data, Context API, and localStorage for state management.

## Features

- 🔐 **Authentication Pages**
  - Login page with email/phone and password
  - Register page with form validation
  - Forgot password page (UI only)
  - OTP verification page (UI only)

- 🏠 **Home Page**
  - Restaurant listing with cards
  - Filter by category, rating, and price range
  - Search functionality (UI)
  - Responsive design

- 🍽️ **Menu Page**
  - Restaurant information header
  - Food items with images, descriptions, and prices
  - Availability badges
  - Add to cart functionality

- 🛒 **Shopping Cart**
  - Add/remove items
  - Increase/decrease quantity
  - Auto total calculation
  - Responsive: sidebar on desktop, bottom sheet on mobile
  - Cart persists in localStorage

- 👤 **User Profile**
  - View profile information
  - Edit profile details
  - Upload profile picture (preview only)
  - Address management
  - Logout functionality

## Tech Stack

- **React.js** (JavaScript only)
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Context API** for state management (Auth & Cart)
- **localStorage** for data persistence
- **Vite** as build tool

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to the URL shown in the terminal (usually `http://localhost:5173`)

## Project Structure

```
src/
├── components/       # Reusable components
│   ├── Navbar.jsx
│   └── Cart.jsx
├── context/          # Context API providers
│   ├── AuthContext.jsx
│   └── CartContext.jsx
├── data/            # Mock data
│   └── mockData.js
├── pages/           # Page components
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── ForgotPassword.jsx
│   ├── OTPVerification.jsx
│   ├── Home.jsx
│   ├── Menu.jsx
│   ├── Profile.jsx
│   └── Checkout.jsx
├── App.jsx          # Main app component with routing
├── main.jsx         # Entry point
└── index.css        # Global styles
```

## Demo Credentials

For the OTP verification page, use:
- **OTP**: `123456`

For login/register, any valid email format will work (e.g., `user@example.com`). The app uses localStorage to simulate authentication.

## Features in Detail

### Authentication
- Form validation on all auth pages
- Password show/hide toggle
- OTP input with auto-focus and paste support
- Simulated login/register (stores in localStorage)

### Cart Management
- Items persist across page refreshes
- Cart clears when adding items from a different restaurant
- Real-time total calculation including tax and delivery fees
- Responsive cart UI (sidebar on desktop, bottom sheet on mobile)

### Profile Management
- Edit profile information
- Profile picture upload (preview only, stored in localStorage)
- Address management
- Logout clears all stored data

## Notes

- This is a **frontend-only** project with no backend integration
- All data is stored in localStorage
- Images use placeholder URLs from Unsplash
- No actual API calls are made
- Authentication is simulated using localStorage

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## License

This project is for educational purposes.

