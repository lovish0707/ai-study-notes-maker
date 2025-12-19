# AI Study Notes Maker 🎓

Transform your study material into concise AI-generated summaries and interactive quizzes using the power of Google Gemini AI.

## ✨ Features

- **📝 AI Summary Generator**: Convert lengthy study material into concise, well-structured summaries
- **🎯 Interactive Quiz Generator**: Automatically create 5 multiple-choice questions from your content
- **📄 File Upload Support**: Upload PDF or TXT files for processing
- **🎨 Modern UI**: Beautiful glassmorphism design with smooth animations
- **⚡ Fast & Efficient**: Powered by Google's Gemini AI model

## 🚀 Getting Started

### Prerequisites

- Python 3.8 or higher
- Google Gemini API key (free tier available)

### Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd "L:\python HW programs\ai_study_notes"
   ```

2. **Install required dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up your API key**:
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Click "Create API Key" to get your free key
   - Copy `.env.example` to `.env`:
     ```bash
     copy .env.example .env
     ```
   - Open `.env` and replace `your_api_key_here` with your actual API key:
     ```
     GEMINI_API_KEY=your_actual_api_key_here
     ```

4. **Run the application**:
   ```bash
   python app.py
   ```

5. **Open your browser** and navigate to:
   ```
   http://localhost:5000
   ```

## 📖 How to Use

### Summary Generation

1. **Switch to Summary Tab** (default)
2. **Input your study material** either by:
   - Uploading a PDF or TXT file
   - Pasting/typing text directly
3. **Click "Generate Summary"**
4. **View your AI-generated summary** and copy it if needed

### Quiz Generation

1. **Switch to Quiz Tab**
2. **Input your study material** either by:
   - Uploading a PDF or TXT file
   - Pasting/typing text directly
3. **Click "Generate Quiz"**
4. **Answer the 5 multiple-choice questions**
5. **Submit to see your score** and correct answers

## 🛠️ Technology Stack

### Backend
- **Flask**: Lightweight web framework
- **Google Gemini AI**: Advanced language model for content generation
- **PyPDF2**: PDF text extraction
- **Python-dotenv**: Environment variable management

### Frontend
- **HTML5**: Semantic structure
- **CSS3**: Modern styling with glassmorphism effects
- **Vanilla JavaScript**: Interactive functionality
- **Google Fonts (Inter)**: Clean, modern typography

## 📁 Project Structure

```
ai_study_notes/
├── app.py                 # Flask backend server
├── requirements.txt       # Python dependencies
├── .env.example          # Environment variable template
├── .env                  # Your API key (create this)
├── static/
│   ├── index.html        # Main HTML page
│   ├── styles.css        # Styling and animations
│   └── script.js         # Frontend logic
└── README.md            # This file
```

## 🎨 Design Features

- **Glassmorphism**: Frosted glass effect on cards
- **Gradient Background**: Animated, vibrant gradient orbs
- **Smooth Transitions**: Polished micro-interactions
- **Responsive Design**: Works on all screen sizes
- **Modern Color Palette**: Purple, blue, and pink gradients

## 🔧 Troubleshooting

### "API key not configured" error
- Make sure you created a `.env` file (not `.env.example`)
- Verify your API key is correct and has no extra spaces
- Restart the Flask server after updating `.env`

### "Failed to extract text from PDF"
- Ensure your PDF contains selectable text (not scanned images)
- Try converting the PDF to TXT first

### Port 5000 already in use
- Change the port in `app.py`:
  ```python
  app.run(debug=True, port=5001)  # Use different port
  ```

## 📝 License

This project is open source and available for educational purposes.

## 🙏 Credits

- Built with [Google Gemini AI](https://ai.google.dev/)
- Icons from SVG library
- Fonts from [Google Fonts](https://fonts.google.com/)

---

**Happy Studying! 📚✨**
