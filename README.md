# ATS Pro Resume Maker

A powerful and elegant Applicant Tracking System (ATS) optimized Resume editor built purely with HTML, CSS, and JS. 

## 🚀 How to Deploy & Update on Netlify easily

To ensure that your changes are instantly deployed when you make updates in the future, the best way to host this project is by connecting a **GitHub repository to Netlify**. 

I have already initialized the Git repository locally on your computer. Here are the steps to finish the setup:

### Step 1: Push to GitHub 
1. Go to [GitHub.com](https://github.com) and create a new repository called **ATS-Pro-Resume**. Leave the repository empty (don't add a README or .gitignore).
2. Open a terminal or Git Bash inside your `C:\Users\hp\Desktop\ATS pro` folder.
3. Run the following commands to link and upload your files (replace `<YOUR_USERNAME>` with your GitHub username):
   ```bash
   git remote add origin https://github.com/<YOUR_USERNAME>/ATS-Pro-Resume.git
   git push -u origin master
   ```

### Step 2: Deploy to Netlify
1. Log in to [Netlify.com](https://app.netlify.com/).
2. On the dashboard, click on **Add new site** -> **Import an existing project**.
3. Select **GitHub** as the Git provider and authorize Netlify.
4. Pick the **ATS-Pro-Resume** repository from the list.
5. In the build settings, leave everything blank or as default. Netlify will automatically detect the `netlify.toml` file I created for you.
6. Click **Deploy site**.

### 🛠 How to Update the Site After Deployment
Once deployed using this method, **updating the website is automatic!**

Whenever you change a file (e.g. updating `index.html` or `style.css`):
1. Open your terminal in the `ATS pro` folder.
2. Run these commands:
   ```bash
   git add .
   git commit -m "Updated the resume design"
   git push
   ```
3. Look at your live site! Netlify will automatically detect the push and update your website in seconds.

## Built with
* HTML5
* Vanilla CSS 
* Vanilla JavaScript (ES6)
* jsPDF and HTML2Canvas (for PDF generation)
