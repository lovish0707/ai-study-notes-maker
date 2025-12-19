from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from google.genai import Client
from PyPDF2 import PdfReader
import os
from dotenv import load_dotenv
import io

# Load environment variables
load_dotenv()

# Initialize Flask app with proper static configuration
app = Flask(__name__, 
            static_folder='static',
            static_url_path='/static')
CORS(app)

# Configure Gemini API
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
if not GEMINI_API_KEY:
    print("WARNING: GEMINI_API_KEY not found in .env file!")
    print("Please create a .env file with your API key.")
    client = None
else:
    client = Client(api_key=GEMINI_API_KEY)

@app.route('/')
def index():
    """Serve the main HTML page"""
    return send_from_directory('static', 'index.html')

@app.route('/static/<path:filename>')
def serve_static(filename):
    """Explicitly serve static files"""
    return send_from_directory('static', filename)

@app.route('/api/summarize', methods=['POST'])
def summarize():
    """Generate AI summary from provided text"""
    try:
        data = request.json
        text = data.get('text', '')
        
        if not text:
            return jsonify({'error': 'No text provided'}), 400
        
        if not client:
            return jsonify({'error': 'API key not configured'}), 500
        
        # Create prompt for summarization
        prompt = f"""You are an expert study notes assistant. Create a concise, well-structured summary of the following study material.

Format the summary as:
- Use clear headings for main topics
- Use bullet points for key concepts
- Highlight important terms
- Keep it concise but comprehensive

Study Material:
{text}

Summary:"""
        
        # Generate summary using new API
        response = client.models.generate_content(
            model='models/gemini-2.5-flash',
            contents=prompt
        )
        summary = response.text
        
        return jsonify({'summary': summary})
    
    except Exception as e:
        print(f"Error in summarize: {str(e)}")
        return jsonify({'error': f'Failed to generate summary: {str(e)}'}), 500

@app.route('/api/generate-quiz', methods=['POST'])
def generate_quiz():
    """Generate multiple-choice quiz from provided text"""
    try:
        data = request.json
        text = data.get('text', '')
        
        if not text:
            return jsonify({'error': 'No text provided'}), 400
        
        if not client:
            return jsonify({'error': 'API key not configured'}), 500
        
        # Create prompt for quiz generation
        prompt = f"""You are an expert quiz creator. Based on the following study material, create exactly 5 multiple-choice questions.

IMPORTANT: Respond ONLY with valid JSON in this exact format (no additional text):
{{
  "questions": [
    {{
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0
    }}
  ]
}}

Rules:
- Create exactly 5 questions
- Each question must have 4 options
- correctAnswer is the index (0-3) of the correct option
- Make questions test understanding, not just memorization
- Ensure proper JSON formatting

Study Material:
{text}"""
        
        # Generate quiz using new API
        response = client.models.generate_content(
            model='models/gemini-2.5-flash',
            contents=prompt
        )
        quiz_text = response.text
        
        # Clean up the response (remove markdown code blocks if present)
        quiz_text = quiz_text.strip()
        if quiz_text.startswith('```json'):
            quiz_text = quiz_text[7:]
        if quiz_text.startswith('```'):
            quiz_text = quiz_text[3:]
        if quiz_text.endswith('```'):
            quiz_text = quiz_text[:-3]
        quiz_text = quiz_text.strip()
        
        # Parse and validate JSON
        import json
        quiz_data = json.loads(quiz_text)
        
        return jsonify(quiz_data)
    
    except Exception as e:
        print(f"Error in generate_quiz: {str(e)}")
        return jsonify({'error': f'Failed to generate quiz: {str(e)}'}), 500

@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Handle file upload and extract text"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Get file extension
        filename = file.filename.lower()
        
        if filename.endswith('.pdf'):
            # Extract text from PDF
            pdf_reader = PdfReader(io.BytesIO(file.read()))
            text = ''
            for page in pdf_reader.pages:
                text += page.extract_text() + '\n'
        
        elif filename.endswith('.txt'):
            # Read text file
            text = file.read().decode('utf-8')
        
        else:
            return jsonify({'error': 'Unsupported file type. Please upload PDF or TXT files.'}), 400
        
        if not text.strip():
            return jsonify({'error': 'No text could be extracted from the file'}), 400
        
        return jsonify({'text': text})
    
    except Exception as e:
        print(f"Error in upload_file: {str(e)}")
        return jsonify({'error': f'Failed to process file: {str(e)}'}), 500

if __name__ == '__main__':
    print("=" * 60)
    print("🚀 AI Study Notes Maker Server")
    print("=" * 60)
    if client:
        print("✅ Gemini API key loaded successfully!")
        print("✅ Using model: gemini-2.5-flash (latest stable)")
    else:
        print("❌ WARNING: No API key found!")
        print("📝 Please create a .env file with your GEMINI_API_KEY")
    
    # Get port from environment variable (for Render) or use 5000 for local
    port = int(os.environ.get('PORT', 5000))
    
    # For production deployment
    is_production = os.environ.get('RENDER', False)
    
    if is_production:
        print(f"🌐 Server running in PRODUCTION mode on port {port}")
        app.run(host='0.0.0.0', port=port, debug=False)
    else:
        print(f"🌐 Server running at: http://localhost:{port}")
        app.run(host='0.0.0.0', port=port, debug=True)
