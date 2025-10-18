# CRM Pro - Super Awesome CRM Solution

A modern, intuitive Customer Relationship Management (CRM) system built with Next.js, TypeScript, and Tailwind CSS. This MVP provides essential CRM functionality with AI-powered insights to help you manage your contacts, companies, and deals effectively.

## 🚀 Features

### Core CRM Functionality
- **Dashboard** - Overview with key metrics and recent activities
- **Contact Management** - Add, edit, delete, and search contacts
- **Company Management** - Manage company information and relationships
- **Deal Pipeline** - Track sales opportunities through different stages
- **Activity Tracking** - Monitor interactions and engagement

### AI-Powered Features
- **Contact Insights** - AI-generated engagement analysis and next action recommendations
- **Deal Scoring** - Intelligent deal probability scoring with recommendations
- **Risk Assessment** - Identify potential churning contacts and at-risk deals

### Technical Features
- **Modern UI/UX** - Clean, responsive design with Tailwind CSS
- **Real-time Data** - Instant updates across all components
- **Search Functionality** - Quick search across all entities
- **Mobile Responsive** - Works perfectly on all devices
- **TypeScript** - Full type safety throughout the application

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **UI Components**: Lucide React icons
- **Styling**: Tailwind CSS
- **Development**: ESLint, TypeScript

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (version 18 or higher)
- **npm** or **yarn** package manager

## 🚀 Quick Start

### 1. Installation

```bash
# Navigate to the project directory
cd crmApp

# Install dependencies
npm install
```

### 2. Database Setup

```bash
# Generate Prisma client and create database
npx prisma generate
npx prisma db push
```

The database file will be created as `dev.db` in your project root.

### 3. Environment Variables

The application uses SQLite by default. The `.env` file is already configured:

```env
DATABASE_URL="file:./dev.db"
```

### 4. Run the Application

```bash
# Start the development server
npm run dev
```

The application will be available at: **http://localhost:3000**

### 5. Build for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

## 📱 Using the Application

### Dashboard
- View key metrics (total contacts, companies, deals, deal value)
- Monitor recent activities
- See deals breakdown by stage

### Managing Contacts
1. Navigate to "Contacts" in the sidebar
2. Click "Add Contact" to create new contacts
3. Use the search bar to find specific contacts
4. Click edit/delete icons to modify contacts

### Managing Companies
1. Navigate to "Companies" in the sidebar
2. Click "Add Company" to create new companies
3. View company details including contact count and deal values
4. Edit or delete companies as needed

### Managing Deals
1. Navigate to "Deals" in the sidebar
2. Click "Add Deal" to create new opportunities
3. Track deals through different stages (prospect → qualified → proposal → negotiation → closed)
4. Associate deals with contacts and companies

### AI Features
- Contact insights are automatically generated based on engagement patterns
- Deal scoring provides probability assessments and recommendations
- Risk factors and opportunities are highlighted for better decision making

## 🗂️ Project Structure

```
crm-app/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── api/               # API routes
│   │   │   ├── contacts/      # Contact endpoints
│   │   │   ├── companies/     # Company endpoints
│   │   │   ├── deals/         # Deal endpoints
│   │   │   └── dashboard/     # Dashboard data
│   │   ├── contacts/          # Contact management page
│   │   ├── companies/         # Company management page
│   │   ├── deals/             # Deal management page
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Dashboard page
│   ├── components/            # Reusable components
│   │   └── Layout.tsx         # Main layout component
│   └── lib/                   # Utility libraries
│       ├── prisma.ts          # Database client
│       └── ai.ts              # AI features
├── prisma/
│   └── schema.prisma          # Database schema
├── public/                    # Static assets
├── .env                       # Environment variables
├── package.json               # Dependencies
└── README.md                  # This file
```

## 🔧 Available Scripts

```bash
# Development
npm run dev          # Start development server with Turbopack

# Production
npm run build        # Build for production
npm start           # Start production server

# Code Quality
npm run lint        # Run ESLint
```

## 🎯 Key Features Explained

### Responsive Design
The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

### Search Functionality
- Search contacts by name, email, or company
- Search companies by name, industry, or location  
- Search deals by title, stage, or associated contact/company

### AI Insights
The AI system analyzes:
- **Contact Engagement**: High/medium/low based on activity patterns
- **Deal Probability**: Scoring from 0-100 with confidence levels
- **Risk Factors**: Identifies potential issues before they become problems
- **Opportunities**: Highlights potential upselling or expansion opportunities

### Data Relationships
- Contacts can be associated with companies
- Deals can be linked to both contacts and companies
- Activities track all interactions across entities

## 🚨 Troubleshooting

### Common Issues

**Database not found**
```bash
npx prisma db push
```

**Port 3000 already in use**
```bash
# Kill the process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
npm run dev -- -p 3001
```

**Build errors**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Development Tips

1. **Database Reset**: If you need to reset the database, delete `dev.db` and run `npx prisma db push`
2. **Adding Data**: Use the UI to add sample data for testing
3. **API Testing**: All API endpoints follow REST conventions and return JSON

## 🔮 Future Enhancements

This MVP can be extended with:
- Email integration
- Calendar synchronization
- Advanced reporting and analytics
- Workflow automation
- Team collaboration features
- Integration with third-party services
- Advanced AI features with real language models
- File attachments and document management

## 📄 License

This project is open source and available under the MIT License.

---

**Enjoy using CRM Pro!** 🎉

For questions or support, please check the code or create an issue in the repository.
