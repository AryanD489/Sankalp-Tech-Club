# Sankalp Software Club 🚀

[![Netlify Status](https://api.netlify.com/api/v1/badges/your-site-id/deploy-status)](https://app.netlify.com/sites/your-site-name/deploys)

Sankalp Software Club (Sankalp Tech Club) is a digital platform designed for the students of **Dr. D. Y. Patil ACS College, Pimpri**. It serves as a central hub for showcasing innovation, sharing technical knowledge, and building a strong community of developers.

## 🌟 Key Features

- **Project Showcase**: A dedicated space for students to list and describe their software projects.
- **Student Dashboard**: Personalized area for students to submit new projects and manage their existing ones.
- **Admin Management**: Comprehensive dashboard for club admins to review, approve, or manage project submissions and members.
- **User Authentication**: Secure ERP-based login system powered by Firebase.
- **Dynamic Filtering**: Easily browse projects by department, tech stack, or academic year.
- **Dark/Light Mode**: Premium UI with a smooth theme toggle for an enhanced user experience.
- **Responsive Design**: Fully optimized for mobile, tablet, and desktop viewing.

## 🛠️ Tech Stack

- **Frontend**: HTML5, Vanilla CSS3, JavaScript (ES6+)
- **Backend/Database**: Firebase Firestore
- **Authentication**: Firebase Authentication
- **Deployment**: Netlify
- **Build Tool**: Custom Node.js build script for environment configuration

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- A Firebase Project

### Local Setup

1. **Clone the repository**:
   ```bash
   git clone <your-repo-link>
   cd "software club - Copy"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Firebase**:
   Create a `.env` file in the root directory and add your Firebase credentials:
   ```env
   FIREBASE_API_KEY=your_api_key
   FIREBASE_AUTH_DOMAIN=your_auth_domain
   FIREBASE_PROJECT_ID=your_project_id
   FIREBASE_STORAGE_BUCKET=your_storage_bucket
   FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   FIREBASE_APP_ID=your_app_id
   ```

4. **Generate Configuration**:
   Run the build script to generate the `config.js` file:
   ```bash
   npm run build
   ```

5. **Run the App**:
   Open `index.html` in your browser (use Live Server for the best experience).

## 🌐 Deployment (Netlify)

This project is configured for seamless deployment on Netlify.

1. Connect your GitHub repository to Netlify.
2. Set the **Build Command** to `npm run build`.
3. Set the **Publish Directory** to `.` (root).
4. Add the Firebase credentials listed above to the **Environment Variables** in Netlify's Site Settings.

---
Developed with ❤️ by the **Sankalp Software Club** team at Dr. D. Y. Patil College, Pimpri.
