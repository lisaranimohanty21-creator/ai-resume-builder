# ATS Resume Builder

A complete step-by-step resume builder web application built with Next.js 15, Tailwind CSS, ShadCN UI, and Material UI. Features AI-powered content generation, multiple template options, and export capabilities.

![ATS Resume Builder](https://img.shields.io/badge/Next.js-15-black) ![React](https://img.shields.io/badge/React-18-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38B2AC) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow)

## ✨ Features

### 🎯 Core Features
- **Step-by-Step Wizard**: Guided resume creation process with 8 comprehensive steps
- **AI-Powered Content**: Gemini API integration for smart content generation
  - Professional summary generation
  - Bullet point enhancement
  - Skills suggestions
- **Multiple Templates**: Professional, Modern, and Minimal designs
- **ATS Optimization**: Resume formats optimized for Applicant Tracking Systems
- **Real-time Preview**: Live preview as you build your resume
- **Export Options**: PDF and Word document export capabilities
- **Responsive Design**: Mobile-friendly interface

### 🔐 Authentication & Management
- **User Authentication**: Secure login and registration system
- **Resume Management**: Create, edit, delete, and manage multiple resumes
- **Auto-save**: Automatic saving with Zustand state management
- **Progress Tracking**: Visual progress indicators and step navigation
- **Search & Filter**: Find your resumes quickly with search functionality

### 🎨 Templates
1. **Professional Template**: Clean, ATS-friendly design for corporate roles
2. **Modern Template**: Timeline-based layout with color accents for creative fields
3. **Minimal Template**: Minimalist design focusing on typography and white space

### ⌨️ Keyboard Shortcuts
- **Ctrl+S**: Save resume
- **Alt+→**: Next step
- **Alt+←**: Previous step
- **Ctrl+?**: Show keyboard shortcuts
- **Esc**: Cancel current action

### 🔔 Smart Notifications
- Real-time feedback for user actions
- Success, error, warning, and info messages
- Auto-dismissing notifications with manual control

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Gemini API key (optional, for AI features)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ats-resume-builder
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   # Copy the environment template
   cp .env.example .env.local
   
   # Edit .env.local and add your Gemini API key
   GOOGLE_GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3001](http://localhost:3001)

## 🛠️ Technology Stack

- **Next.js 15**: React framework with App Router
- **React 18**: UI library  
- **Tailwind CSS**: Utility-first CSS framework
- **ShadCN UI**: Component library
- **Zustand**: State management
- **Google Gemini API**: AI-powered content generation
- **jsPDF & docx**: Export functionality

Built with ❤️ for job seekers everywhere. Good luck with your applications! 🚀

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## 🔧 Troubleshooting

### Common Issues and Solutions

#### 1. AI Features Not Working
**Problem**: AI suggestions are not generating content
**Solutions**:
- Verify your Gemini API key is correctly set in `.env.local`
- Ensure you have an active internet connection
- Check that you have work experience added before generating skills
- Verify the API key has proper permissions

#### 2. Export Not Working
**Problem**: PDF/Word export fails or produces empty documents
**Solutions**:
- Ensure all required resume sections have content
- Check browser permissions for file downloads
- Clear browser cache and try again
- Make sure you have selected a template

#### 3. Resume Not Saving
**Problem**: Changes are not being saved
**Solutions**:
- Check browser local storage isn't full
- Ensure JavaScript is enabled
- Use Ctrl+S to manually save
- Refresh the page and try again

#### 4. Template Not Loading
**Problem**: Resume preview shows blank or incorrect template
**Solutions**:
- Ensure you've selected a template in the preview page
- Check that all form fields are properly filled
- Clear browser cache and reload

### Development Issues

#### 1. Next.js Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
npm install

# Restart development server
npm run dev
```

#### 2. Component Import Errors
- Verify all file paths use correct casing
- Check that exports/imports match exactly
- Ensure all dependencies are installed

## 📱 Mobile Responsiveness

The application is fully responsive and works on:
- **Desktop**: Full feature set with sidebar navigation
- **Tablet**: Adapted layout with collapsible navigation
- **Mobile**: Touch-friendly interface with stacked layouts

## 🎯 Best Practices for ATS Optimization

The templates follow ATS best practices:

1. **Clean Formatting**: Simple, consistent formatting without fancy graphics
2. **Standard Fonts**: Uses web-safe fonts for compatibility
3. **Keyword Optimization**: Encourages relevant keywords throughout
4. **Proper Structure**: Clear sections with standard headings
5. **No Images**: Avoids images that ATS systems can't read
6. **Machine Readable**: Uses proper HTML structure for parsing

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically

### Manual Deployment
```bash
# Build the application
npm run build

# Start production server
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Search existing GitHub issues
3. Create a new issue with detailed information
4. Include browser version, error messages, and steps to reproduce

## 🎉 Acknowledgments

- Next.js team for the amazing framework
- ShadCN for the beautiful UI components
- Google for the Gemini AI API
- The open-source community for inspiration and tools
