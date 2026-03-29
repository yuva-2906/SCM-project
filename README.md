# I-Enabled Education Access Policy Configuration System

## Project Overview

A comprehensive AI-enabled platform for managing education access policies with role-based access control for administrators, institutions (teachers), and students. The system features smooth animations, multi-step registration, interconnected authentication, and **fully functional data flow between all portals**.

**🔗 All modules are interconnected**: Changes made by admins are visible to teachers, and policy updates immediately affect student access. See [SYSTEM_GUIDE.md](./SYSTEM_GUIDE.md) for complete interconnection details.

**📊 Pre-loaded with sample data**: 15 resources, 3 active policies, 40+ access logs, and AI recommendations ready to explore.

## Features

### Enhanced Authentication System

#### Multi-Step Sign Up Process
1. **Role Selection Step**:
   - Visual role cards with icons for Administrator, Teacher/Institution, and Student
   - Animated selection with hover effects and confirmation checkmarks
   - Clear descriptions of each role's capabilities
   
2. **Details Collection Step**:
   - Full name input
   - Username (3+ characters, alphanumeric and underscores)
   - Institution selection (for teachers and students)
   - Password with strength requirements (8+ characters, uppercase, number, special character)
   - Password confirmation
   - Back button to change role selection

#### Animated Login Page
- Gradient background with grid pattern
- Smooth fade-in and slide animations
- Animated icons and form elements
- Loading states with spinner
- Automatic role-based redirection after login

### Role-Based Portals

#### Admin Portal
- **Enhanced Dashboard** with:
  - Animated stat cards showing trends
  - Color-coded metrics (users, policies, events, alerts)
  - Recent activity feed with timestamps
  - Quick action buttons for common tasks
  - Hover effects and smooth transitions
- **User Management**: Create, edit, activate/deactivate users, assign roles
- **Institution Management**: Create, edit, and delete educational institutions
  - Required before teachers/students can register
  - Manage institution details and descriptions
  - View all institutions in the system
- **Policy Management**: View and manage all policies across institutions
- **Reports & Analytics**: Comprehensive system analytics
  - Users by role distribution
  - Policies by status breakdown
  - Export functionality (JSON format)
  - Visual charts and progress bars
  - Real-time statistics
- **System Settings**: Configure session timeout, password rules, lockout settings
- **Notifications**: System-wide alerts and policy updates

#### Institution/Teacher Portal
- **Dashboard** with institution-specific metrics
- **Student Management**: View and manage enrolled students
  - Filter by status (active/inactive)
  - Search by name, username, or email
  - View student statistics and enrollment dates
  - Track active vs inactive students
- **Policy Management**: Create and manage access policies for students
- **AI Recommendations**: AI-powered policy optimization suggestions
- **Resource Monitoring**: Track resource access and usage statistics
- **Notifications**: Policy updates and AI recommendation alerts

#### Student Portal
- **Dashboard** with accessible resource categories
- **Resource Library**: Browse and access educational resources based on assigned policies
- **My Progress**: Track learning journey and achievements
  - View total resources accessed
  - Weekly and monthly activity statistics
  - Progress towards learning goals
  - Achievement badges (First Steps, Active Learner, Dedicated Student, Master Scholar)
  - Recent activity timeline
  - Completion percentage tracking
- **Notifications**: Policy changes affecting student access

### Animations & Visual Enhancements

- **Page Transitions**: Smooth fade-in, slide-up, slide-down, and scale-in animations
- **Card Animations**: Staggered animations with delays for visual flow
- **Hover Effects**: Scale, shadow, and translate effects on interactive elements
- **Loading States**: Skeleton loaders and spinners
- **Background Effects**: Gradient backgrounds with grid patterns
- **Button Interactions**: Smooth transitions on hover and click

### Interconnected Login System

All users (admin, teacher, student) use the same authentication system:
- Shared user database with role-based access control
- Single sign-on experience
- Automatic redirection based on user role
- Session management across all portals
- Unified notification system

## Getting Started

### First Time Setup

1. **Create Your Account**:
   - Navigate to `/signup`
   - Select your role (Administrator, Teacher/Institution, or Student)
   - Fill in your details:
     - Full name
     - Username (unique identifier)
     - Institution (for teachers and students)
     - Password (must meet security requirements)
   - Click "Create Account"
   - **Note**: The first user to register automatically becomes an administrator

2. **Login**:
   - Navigate to `/login`
   - Enter your username and password
   - You'll be automatically redirected to your role-specific portal

3. **Admin Setup** (First User):
   - Create institution accounts via User Management
   - Assign roles to users
   - Configure system settings
   - Create initial policies

### User Roles

- **Admin**: Full system access, user management, global policy oversight, system configuration
- **Institution/Teacher**: Manage policies and students within their institution, view AI recommendations
- **Student**: Access resources based on assigned policies, view notifications

### Password Requirements

- Minimum 8 characters
- At least one uppercase letter
- At least one number
- At least one special character (!@#$%^&*(),.?":{}|<>)

### Username Requirements

- Minimum 3 characters
- Only letters, numbers, and underscores allowed
- Must be unique across the system

## Technical Features

### Animation System
- Custom CSS animations for fade, slide, scale, and bounce effects
- Staggered animation delays for sequential element appearance
- Smooth transitions on all interactive elements
- Grid pattern backgrounds for visual depth

### Security
- Role-based access control (RBAC)
- Password complexity validation
- Account lockout after 5 failed attempts
- Session timeout management
- Secure password storage with Supabase Auth

### Database
- Supabase backend with PostgreSQL
- Row Level Security (RLS) policies
- Real-time data synchronization
- Comprehensive audit logging

## Project Info

**Built with**: React, TypeScript, Supabase, shadcn/ui, Tailwind CSS

**Key Technologies**:
- React 18 with TypeScript for type-safe development
- Supabase for authentication and database
- shadcn/ui for consistent UI components
- Tailwind CSS for responsive design and animations
- React Router for navigation
- date-fns for date formatting

## Development

### Environment Requirements
- Node.js ≥ 20
- npm ≥ 10

### Installation
```bash
npm install
```

### Run Development Server
```bash
npm run dev -- --host 127.0.0.1
```

### Build for Production
```bash
npm run build
```

### Lint Code
```bash
npm run lint
```

## Support

For issues or questions, please refer to the system documentation or contact your administrator.

## Project Directory

```
├── README.md # Documentation
├── components.json # Component library configuration
├── index.html # Entry file
├── package.json # Package management
├── postcss.config.js # PostCSS configuration
├── public # Static resources directory
│   ├── favicon.png # Icon
│   └── images # Image resources
├── src # Source code directory
│   ├── App.tsx # Entry file
│   ├── components # Components directory
│   ├── context # Context directory
│   ├── db # Database configuration directory
│   ├── hooks # Common hooks directory
│   ├── index.css # Global styles
│   ├── layout # Layout directory
│   ├── lib # Utility library directory
│   ├── main.tsx # Entry file
│   ├── routes.tsx # Routing configuration
│   ├── pages # Pages directory
│   ├── services # Database interaction directory
│   ├── types # Type definitions directory
├── tsconfig.app.json # TypeScript frontend configuration file
├── tsconfig.json # TypeScript configuration file
├── tsconfig.node.json # TypeScript Node.js configuration file
└── vite.config.ts # Vite configuration file
```

## Tech Stack

Vite, TypeScript, React, Supabase

## Development Guidelines

### How to edit code locally?

You can choose [VSCode](https://code.visualstudio.com/Download) or any IDE you prefer. The only requirement is to have Node.js and npm installed.

### Environment Requirements

```
# Node.js ≥ 20
# npm ≥ 10
Example:
# node -v   # v20.18.3
# npm -v    # 10.8.2
```

### Installing Node.js on Windows

```
# Step 1: Visit the Node.js official website: https://nodejs.org/, click download. The website will automatically suggest a suitable version (32-bit or 64-bit) for your system.
# Step 2: Run the installer: Double-click the downloaded installer to run it.
# Step 3: Complete the installation: Follow the installation wizard to complete the process.
# Step 4: Verify installation: Open Command Prompt (cmd) or your IDE terminal, and type `node -v` and `npm -v` to check if Node.js and npm are installed correctly.
```

### Installing Node.js on macOS

```
# Step 1: Using Homebrew (Recommended method): Open Terminal. Type the command `brew install node` and press Enter. If Homebrew is not installed, you need to install it first by running the following command in Terminal:
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
Alternatively, use the official installer: Visit the Node.js official website. Download the macOS .pkg installer. Open the downloaded .pkg file and follow the prompts to complete the installation.
# Step 2: Verify installation: Open Command Prompt (cmd) or your IDE terminal, and type `node -v` and `npm -v` to check if Node.js and npm are installed correctly.
```

### After installation, follow these steps:

```
# Step 1: Download the code package
# Step 2: Extract the code package
# Step 3: Open the code package with your IDE and navigate into the code directory
# Step 4: In the IDE terminal, run the command to install dependencies: npm i
# Step 5: In the IDE terminal, run the command to start the development server: npm run dev -- --host 127.0.0.1
# Step 6: if step 5 failed, try this command to start the development server: npx vite --host 127.0.0.1
```

### How to develop backend services?

Configure environment variables and install relevant dependencies.If you need to use a database, please use the official version of Supabase.

## Learn More

You can also check the help documentation: Download and Building the app（ [https://intl.cloud.baidu.com/en/doc/MIAODA/s/download-and-building-the-app-en](https://intl.cloud.baidu.com/en/doc/MIAODA/s/download-and-building-the-app-en)）to learn more detailed content.
