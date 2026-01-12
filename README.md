# Job Application Tracking System (ATS) Backend

A production-ready backend for managing job postings, candidate applications, and recruitment workflows.

## Features

- **User Management**: Recruiters, Recruiter Members, and Candidates
- **Company Profiles**: Multi-team recruitment setup
- **Job Postings**: Full CRUD operations with status tracking
- **Application Tracking**: Complete lifecycle management (APPLIED → SHORTLISTED → INTERVIEW → OFFER → REJECTED)
- **Recruiter Notes**: Add and manage notes on applications
- **Authentication**: JWT-based with role-based authorization
- **Search & Filtering**: Pagination support and advanced filtering

## Tech Stack

- Node.js & Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcrypt for password hashing
- dotenv for configuration

## Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Update the `.env` file with your MongoDB connection string and JWT secret.

3. **Start the server**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

The server will start on port 5000 by default.

## API Endpoints

### Authentication
- `POST /api/auth/register/recruiter` - Register as recruiter with company
- `POST /api/auth/register/candidate` - Register as candidate
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Companies
- `GET /api/companies/:id` - Get company profile
- `PUT /api/companies/:id` - Update company (admin only)
- `POST /api/companies/:id/team-members` - Add team member (admin only)

### Jobs
- `POST /api/jobs/:companyId` - Create job (recruiter only)
- `GET /api/jobs/company/:companyId` - Get company jobs
- `GET /api/jobs/:id` - Get single job
- `PUT /api/jobs/:id` - Update job (creator only)
- `DELETE /api/jobs/:id` - Delete job (creator only)

### Applications
- `POST /api/applications/apply` - Apply to job (candidate only)
- `GET /api/applications/candidate/my-applications` - Get my applications (candidate only)
- `GET /api/applications/job/:jobId` - Get job applications (recruiter only)
- `GET /api/applications/:id` - Get single application
- `PUT /api/applications/:id/status` - Update application status (recruiter only)
- `POST /api/applications/:id/notes` - Add note to application (recruiter only)

## Database Models

### User
- Email, password, first name, last name
- Role: recruiter, recruiter_member, candidate
- Company reference (for recruiters)
- Active status

### Company
- Name, description, website
- Industry, location
- Admin user and team members
- Job count tracking

### Job
- Title, description, requirements
- Location, salary range, job type
- Company and poster references
- Status: OPEN or CLOSED
- Applicant count

### Application
- Candidate and job references
- Resume URL and cover letter
- Status with history tracking
- Recruiter notes with timestamps

## Project Structure

```
src/
├── config/         # Database configuration
├── controllers/    # Business logic
├── routes/         # API endpoints
├── models/         # Mongoose schemas
├── middlewares/    # Auth and error handling
├── app.js          # Express app setup
└── server.js       # Entry point
```

## Error Handling

The API uses consistent error responses with appropriate HTTP status codes:
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (auth required or invalid credentials)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `500`: Server Error

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Role-based authorization
- Unique application constraint (prevent duplicates)
- Secure indexes for performance

## Development

Built following senior backend engineering best practices:
- Clean MVC architecture
- Centralized error handling
- Request validation
- Clear separation of concerns
- Scalable and maintainable code
