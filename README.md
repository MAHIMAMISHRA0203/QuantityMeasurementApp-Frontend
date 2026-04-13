# Quantity Measurement App

A modern Angular application for converting between different units of measurement with user authentication and backend integration.

## Features

- 🔐 **User Authentication**: Complete signup and login system with protected routes
- 📏 **Unit Conversion**: Convert between length, mass, volume, and temperature units
- 📊 **Conversion History**: Track your conversion history stored in the database
- 🌙 **Dark Mode**: Toggle between light and dark themes
- ⭐ **Favorites**: Save your favorite conversions
- 💡 **Tips**: Helpful conversion tips and guidance
- 📱 **Responsive Design**: Modern, mobile-friendly interface
- ⚡ **Real-time Feedback**: Instant conversion results with success/error messaging

## Tech Stack

- **Frontend**: Angular 19 (Standalone Components)
- **Backend**: Spring Boot (Java)
- **Authentication**: Client-side with localStorage (demo purposes)
- **Styling**: CSS with modern gradients, animations, and glassmorphism
- **HTTP Client**: Angular HttpClient for API communication
- **Routing**: Angular Router with route guards

## Prerequisites

- Node.js 18+
- Angular CLI 19+
- Java 17+ (for backend)
- Maven (for backend)

## Installation & Setup

### Frontend Setup

1. Navigate to the frontend directory:

   ```bash
   cd quantity-measurement-app
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm start
   ```

4. Open your browser and navigate to `http://localhost:4200`

### Backend Setup

1. Navigate to the backend directory:

   ```bash
   cd ../QuantityMeasurementApp
   ```

2. Run the Spring Boot application:

   ```bash
   ./mvnw spring-boot:run
   ```

   The backend will start on `http://localhost:8080`

## Authentication Flow

### First Time Users

1. Visit the application (redirects to login)
2. Click "Sign Up" to create a new account
3. Fill in username, email, and password
4. Account created successfully → redirected to login
5. Login with your credentials → access the main app

### Returning Users

1. Use your username/email and password to login
2. Access granted to the main application features

### Protected Routes

- **Home (Converter)** - requires authentication
- **History** - requires authentication
- **Login/Signup** - accessible without authentication

## Usage

### Home Page (Converter)

- Select a measurement category (📏 Length, ⚖️ Mass, 🧪 Volume, 🌡️ Temperature)
- Enter a numeric value with loading indicators
- Choose source and target units from expanded options
- Click "🚀 Convert" to see animated results
- Use "🔄 Swap" to reverse conversion direction
- Toggle 🌙 dark mode for better visibility
- Save ⭐ favorite conversions
- View 💡 helpful tips

### History Page

- View all previous conversion operations
- See operation details, results, and timestamps
- Clear all history with the "Clear History" button

### User Management

- User data stored locally in browser's localStorage
- Passwords stored in plain text (demo purposes only)
- In production, implement proper backend authentication

## API Endpoints

The frontend communicates with these backend endpoints:

- `POST /measurements/convert` - Perform unit conversion
- `GET /measurements/history` - Retrieve conversion history
- `DELETE /measurements/history` - Clear all history
- `GET /measurements/history/by-type?type={operation}` - Filter history by operation type

## Development

### Building for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/quantity-measurement-app/` directory.

### Running Tests

```bash
npm test
```

### Code Scaffolding

Run `ng generate component component-name` to generate a new component.

## Features Overview

### Modern UI Design

- Gradient backgrounds and glassmorphism effects
- Smooth animations and hover effects
- Responsive grid layouts
- Consistent color scheme with purple/blue gradients

### Backend Integration

- HTTP client service for API communication
- Error handling for failed requests
- Real-time data fetching and updates

### Component Architecture

- Standalone Angular components
- Reactive forms with two-way data binding
- Service-based architecture for API calls

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and build
5. Submit a pull request

## License

This project is licensed under the MIT License.

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
