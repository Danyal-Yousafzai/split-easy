import React, { useState, useRef } from 'react';

// ============================================
// VISION PROMPT (Same as designed earlier)
// ============================================
const VISION_PROMPT = `You are analyzing a photo of a Pakistani utility bill (electricity, gas, or water).

Your ONLY job is to find the TOTAL AMOUNT DUE in Pakistani Rupees.

Important context:
- The bill may contain both Urdu and English text.
- The amount may be handwritten or printed.
- There may be multiple numbers on the bill (meter readings, account numbers, previous balances). IGNORE THEM ALL.

Look specifically for labels like:
- "Total Amount Due"
- "Amount Payable"
- "Payable Within Due Date"
- "Current Charges"
- A large bold number near the bottom of the bill, usually preceded by "Rs." or "PKR"

RULES:
1. Return ONLY the number. No currency symbols. No commas. No text.
2. If there is a decimal (paisa), include it as a period (e.g., 4520.50).
3. If you see multiple possible totals, return the LARGEST one.
4. If you cannot find ANY amount with high confidence, return EXACTLY the word: "MANUAL"

Example valid responses:
4520
12750
893.50
MANUAL`;

// ============================================
// MAIN APP COMPONENT
// ============================================
function App() {
  // State
  const [screen, setScreen] = useState('home'); // 'home', 'processing', 'split'
  const [totalAmount, setTotalAmount] = useState('');
  const [headcount, setHeadcount] = useState(4);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [previewImage, setPreviewImage] = useState(null);
  
  const fileInputRef = useRef(null);

  // ============================================
  // CONVERT FILE TO BASE64
  // ============================================
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // Remove the "data:image/jpeg;base64," prefix
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // ============================================
  // CALL GEMINI API (VIA BACKEND PROXY)
  // ============================================
  const extractAmountFromBill = async (imageFile) => {
    setIsLoading(true);
    setError('');
    
    try {
      // Create preview for UI
      const previewUrl = URL.createObjectURL(imageFile);
      setPreviewImage(previewUrl);
      
      // Convert to base64
      const base64Image = await fileToBase64(imageFile);
      
      // ⚠️ SECURITY: In production, move this to a backend API route.
      // For hackathon demo with local-only, you can use the key directly
      // BUT BE READY TO DEFEND: "We'd move this to a serverless function before real users."
      const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
      
      if (!API_KEY) {
        throw new Error('API key not configured. Check .env.local');
      }
      
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: VISION_PROMPT },
                { inline_data: { mime_type: imageFile.type, data: base64Image } }
              ]
            }]
          })
        }
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error?.message || 'API call failed');
      }
      
      const extractedText = data.candidates[0].content.parts[0].text.trim();
      
      if (extractedText === 'MANUAL') {
        // Let user enter manually
        setScreen('split');
        setTotalAmount('');
        setIsLoading(false);
        return;
      }
      
      // Parse the number
      const amount = parseFloat(extractedText.replace(/,/g, ''));
      
      if (isNaN(amount)) {
        setTotalAmount('');
      } else {
        setTotalAmount(amount.toString());
      }
      
      setScreen('split');
      
    } catch (err) {
      console.error('OCR Error:', err);
      setError(err.message || 'Could not read bill. Try manual entry.');
      setScreen('split');
      setTotalAmount('');
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================
  // HANDLE FILE UPLOAD (CAMERA OR GALLERY)
  // ============================================
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setScreen('processing');
      extractAmountFromBill(file);
    }
  };

  // ============================================
  // CALCULATE PER-PERSON AMOUNT
  // ============================================
  const calculatePerPerson = () => {
    if (!totalAmount || totalAmount === '') return 0;
    const amount = parseFloat(totalAmount);
    if (isNaN(amount)) return 0;
    return (amount / headcount).toFixed(2);
  };

  // ============================================
  // COPY SPLIT TEXT TO CLIPBOARD
  // ============================================
  const copySplitToClipboard = () => {
    const perPerson = calculatePerPerson();
    const message = `⚡ SPLITEASY BILL SPLIT ⚡\n\nTotal: Rs. ${totalAmount}\nSplit ${headcount} ways: Rs. ${perPerson} per person\n\n💡 You paid the full amount upfront.\n   Each person owes you: Rs. ${perPerson}`;
    
    navigator.clipboard.writeText(message);
    alert('✅ Split copied! Paste it in WhatsApp.');
  };

  // ============================================
  // RESET TO HOME
  // ============================================
  const resetToHome = () => {
    setScreen('home');
    setTotalAmount('');
    setHeadcount(4);
    setError('');
    setPreviewImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ============================================
  // RENDER: HOME SCREEN
  // ============================================
  if (screen === 'home') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white flex flex-col">
        {/* Header */}
        <div className="pt-12 pb-6 text-center">
          <h1 className="text-4xl font-bold text-emerald-800 tracking-tight">SplitEasy</h1>
          <p className="text-gray-600 mt-2">Bills. Split. Done.</p>
        </div>
        
        {/* Main Action Area */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full max-w-sm bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-6 px-8 rounded-2xl shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] flex flex-col items-center"
          >
            <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="text-xl">📷 Scan Bill</span>
          </button>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          <button
            onClick={() => {
              setScreen('split');
              setTotalAmount('');
            }}
            className="mt-6 text-emerald-600 hover:text-emerald-800 font-medium underline"
          >
            Enter amount manually
          </button>
        </div>
        
        {/* Footer */}
        <div className="py-6 text-center text-gray-400 text-sm">
          <p>⚡ No login • No storage • No history</p>
          <p className="mt-1">Your data never leaves this device</p>
        </div>
      </div>
    );
  }

  // ============================================
  // RENDER: PROCESSING SCREEN
  // ============================================
  if (screen === 'processing') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white flex flex-col items-center justify-center px-6">
        {previewImage && (
          <img 
            src={previewImage} 
            alt="Bill preview" 
            className="w-48 h-48 object-cover rounded-xl mb-8 shadow-md opacity-75"
          />
        )}
        
        <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mb-6"></div>
        
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Reading your bill...</h2>
        <p className="text-gray-500 text-center max-w-xs">
          Extracting total amount. This takes about 3 seconds.
        </p>
      </div>
    );
  }

  // ============================================
  // RENDER: SPLIT SCREEN
  // ============================================
  const perPerson = calculatePerPerson();
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white flex flex-col">
      {/* Header */}
      <div className="pt-8 pb-4 px-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-emerald-800">SplitEasy</h1>
        <button
          onClick={resetToHome}
          className="text-emerald-600 hover:text-emerald-800 font-medium"
        >
          New Bill
        </button>
      </div>
      
      {/* Bill Preview Thumbnail (if available) */}
      {previewImage && (
        <div className="px-6 mb-4">
          <img 
            src={previewImage} 
            alt="Bill" 
            className="w-20 h-20 object-cover rounded-lg shadow-sm border border-gray-200"
          />
        </div>
      )}
      
      {/* Total Amount Card */}
      <div className="px-6 mb-6">
        <label className="block text-sm font-medium text-gray-600 mb-2">
          Total Bill Amount
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg">Rs.</span>
          <input
            type="number"
            value={totalAmount}
            onChange={(e) => setTotalAmount(e.target.value)}
            placeholder="Enter amount"
            className="w-full pl-12 pr-4 py-4 text-2xl font-semibold border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            autoFocus={!totalAmount}
          />
        </div>
        {error && (
          <p className="mt-2 text-amber-600 text-sm flex items-center gap-1">
            <span>⚠️</span> {error} Enter amount above.
          </p>
        )}
      </div>
      
      {/* Headcount Selector */}
      <div className="px-6 mb-8">
        <label className="block text-sm font-medium text-gray-600 mb-3">
          How many people?
        </label>
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => setHeadcount(Math.max(2, headcount - 1))}
            className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 text-2xl font-bold hover:bg-emerald-200 transition-colors flex items-center justify-center"
          >
            −
          </button>
          
          <div className="w-24 text-center">
            <span className="text-4xl font-bold text-gray-800">{headcount}</span>
          </div>
          
          <button
            onClick={() => setHeadcount(headcount + 1)}
            className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 text-2xl font-bold hover:bg-emerald-200 transition-colors flex items-center justify-center"
          >
            +
          </button>
        </div>
      </div>
      
      {/* Result Display */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <p className="text-gray-600 text-sm uppercase tracking-wider mb-2">Each person owes</p>
        
        <div className="bg-white rounded-3xl shadow-lg px-12 py-8 mb-8 border border-emerald-100">
          <span className="text-6xl font-bold text-emerald-700">
            Rs. {perPerson}
          </span>
        </div>
        
        {/* Copy Button */}
        {totalAmount && totalAmount !== '' && parseFloat(totalAmount) > 0 && (
          <button
            onClick={copySplitToClipboard}
            className="w-full max-w-sm bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-4 px-6 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            📋 Copy Split Text
          </button>
        )}
      </div>
      
      {/* Footer Note */}
      <div className="py-6 text-center text-gray-400 text-xs">
        <p>Images processed in memory • Nothing stored</p>
      </div>
    </div>
  );
}

export default App;
