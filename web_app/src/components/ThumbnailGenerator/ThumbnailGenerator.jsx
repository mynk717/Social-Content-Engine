import React, { useState } from 'react';
import { 
  Page, 
  Navbar, 
  Block, 
  Button, 
  List, 
  ListInput, 
  Card,
  Preloader, 
} from 'framework7-react';
import { f7 } from 'framework7-react';

const ThumbnailGenerator = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    userPhoto: null,
    userPhotoPreview: null,
    videoType: '',
    style: '',
    mood: '',
    photoPlacement: '',
    additionalDetails: ''
  });
  const [thumbnails, setThumbnails] = useState({
    horizontal: [],
    vertical: []
  });
  const [loading, setLoading] = useState(false);
  const [toastOpened, setToastOpened] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (message) => {
    f7.toast.create({
    text: message,
    closeTimeout: 2000,
  }).open();
  };

  const handlePhotoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData({
          ...formData,
          userPhoto: file,
          userPhotoPreview: e.target.result
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!formData.userPhoto || !formData.videoType || !formData.style || !formData.mood || !formData.photoPlacement) {
      showToast('Please fill all required fields and upload a photo');
      return;
    }

    setLoading(true);
    
    try {
      const formDataObj = new FormData();
      formDataObj.append('user_photo', formData.userPhoto);
      formDataObj.append('video_type', formData.videoType);
      formDataObj.append('style', formData.style);
      formDataObj.append('mood', formData.mood);
      formDataObj.append('photo_placement', formData.photoPlacement);
      formDataObj.append('additional_details', formData.additionalDetails);

      const response = await fetch('http://localhost:8000/api/generate-thumbnails', {
        method: 'POST',
        body: formDataObj
      });

      const result = await response.json();
      
      if (result.success) {
        setThumbnails({
          horizontal: result.horizontal_thumbnails || [],
          vertical: result.vertical_thumbnails || []
        });
        setCurrentStep(3);
        showToast('Thumbnails generated successfully!');
      } else {
        showToast(`Generation failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Error generating thumbnails:', error);
      showToast('Failed to generate thumbnails. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = (imageData, filename) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${imageData}`;
    link.download = filename;
    link.click();
    showToast('Image downloaded!');
  };

  const copyToClipboard = async (imageData) => {
    try {
      const response = await fetch(`data:image/png;base64,${imageData}`);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      showToast('Image copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy image:', err);
      showToast('Failed to copy image');
    }
  };

  const downloadAllAsZip = async () => {
    const allThumbnails = [...thumbnails.horizontal, ...thumbnails.vertical];
    
    if (allThumbnails.length === 0) {
      showToast('No thumbnails to download');
      return;
    }

    try {
      const response = await fetch('http://localhost:8000/api/download-thumbnails-zip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(allThumbnails)
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'thumbnails.zip';
        link.click();
        window.URL.revokeObjectURL(url);
        showToast('ZIP file downloaded!');
      } else {
        showToast('Failed to download ZIP file');
      }
    } catch (error) {
      console.error('Failed to download ZIP:', error);
      showToast('Failed to download ZIP file');
    }
  };

  return (
    <Page>
      <Navbar title="YouTube Thumbnail Generator" />
      
      {/* Step 1: Photo Upload */}
      {currentStep === 1 && (
        <Block>
          <Card>
            <div className="card-content">
              <div className="block-title">Upload Your Photo</div>
              <div className="block-text">
                Upload a high-quality photo of yourself for the thumbnail
              </div>
              
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
                id="photo-upload"
              />
              
              <label 
                htmlFor="photo-upload" 
                className="button button-fill button-large"
                style={{
                  display: 'block',
                  textAlign: 'center',
                  marginBottom: '20px',
                  cursor: 'pointer'
                }}
              >
                Choose Photo
              </label>
              
              {formData.userPhotoPreview && (
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                  <img 
                    src={formData.userPhotoPreview} 
                    alt="Preview" 
                    style={{ 
                      maxWidth: '200px', 
                      maxHeight: '200px',
                      borderRadius: '8px',
                      objectFit: 'cover'
                    }}
                  />
                </div>
              )}
              
              <Button 
                fill 
                large
                disabled={!formData.userPhoto}
                onClick={() => setCurrentStep(2)}
              >
                Continue to Settings
              </Button>
            </div>
          </Card>
        </Block>
      )}
      
      {/* Step 2: Questionnaire */}
      {currentStep === 2 && (
        <Block>
          <List>
            <ListInput
              type="select"
              label="Video Type"
              value={formData.videoType}
              onInput={(e) => setFormData({...formData, videoType: e.target.value})}
            >
              <option value="">Select Video Type</option>
              <option value="tutorial">Tutorial</option>
              <option value="vlog">Vlog</option>
              <option value="gaming">Gaming</option>
              <option value="review">Review</option>
              <option value="entertainment">Entertainment</option>
              <option value="educational">Educational</option>
              <option value="comedy">Comedy</option>
              <option value="music">Music</option>
            </ListInput>
            
            <ListInput
              type="select"
              label="Style"
              value={formData.style}
              onInput={(e) => setFormData({...formData, style: e.target.value})}
            >
              <option value="">Select Style</option>
              <option value="bold">Bold & Dramatic</option>
              <option value="clean">Clean & Minimal</option>
              <option value="colorful">Colorful & Vibrant</option>
              <option value="professional">Professional</option>
              <option value="playful">Playful & Fun</option>
              <option value="dark">Dark & Mysterious</option>
            </ListInput>
            
            <ListInput
              type="select"
              label="Mood"
              value={formData.mood}
              onInput={(e) => setFormData({...formData, mood: e.target.value})}
            >
              <option value="">Select Mood</option>
              <option value="exciting">Exciting</option>
              <option value="calm">Calm</option>
              <option value="mysterious">Mysterious</option>
              <option value="fun">Fun</option>
              <option value="serious">Serious</option>
              <option value="energetic">Energetic</option>
            </ListInput>
            
            <ListInput
              type="select"
              label="Photo Placement"
              value={formData.photoPlacement}
              onInput={(e) => setFormData({...formData, photoPlacement: e.target.value})}
            >
              <option value="">Select Placement</option>
              <option value="left">Left Side</option>
              <option value="right">Right Side</option>
              <option value="center">Center</option>
            </ListInput>
            
            <ListInput
              type="textarea"
              label="Additional Details"
              value={formData.additionalDetails}
              onInput={(e) => setFormData({...formData, additionalDetails: e.target.value})}
              placeholder="Any specific requirements, colors, or text..."
            />
          </List>
          
          <div style={{ padding: '20px' }}>
            <Button 
              onClick={() => setCurrentStep(1)}
              style={{ marginBottom: '10px' }}
            >
              ← Back to Photo
            </Button>
            
            <Button 
              fill 
              large
              onClick={handleGenerate}
              disabled={loading || !formData.videoType || !formData.style || !formData.mood || !formData.photoPlacement}
            >
              {loading ? 'Generating Thumbnails...' : 'Generate Thumbnails'}
            </Button>
            
            {loading && (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Preloader />
                <p>Creating your amazing thumbnails...</p>
              </div>
            )}
          </div>
        </Block>
      )}
      
      {/* Step 3: Results Gallery */}
      {currentStep === 3 && (
        <Block>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            marginBottom: '20px',
            padding: '0 20px'
          }}>
            <Button onClick={() => setCurrentStep(2)}>
              ← Back to Settings
            </Button>
            <Button fill onClick={downloadAllAsZip}>
              Download All ZIP
            </Button>
          </div>
          
          {/* Horizontal Thumbnails */}
          <div className="block-title">Horizontal Thumbnails (YouTube)</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', padding: '20px' }}>
            {thumbnails.horizontal.map((image, index) => (
              <Card key={index}>
                <img 
                  src={`data:image/png;base64,${image}`} 
                  alt={`Horizontal thumbnail ${index + 1}`}
                  style={{ width: '100%', height: 'auto', borderRadius: '8px' }}
                />
                <div style={{ padding: '10px', display: 'flex', gap: '10px' }}>
                  <Button 
                    small 
                    fill
                    onClick={() => downloadImage(image, `horizontal_thumbnail_${index + 1}.png`)}
                  >
                    Download
                  </Button>
                  <Button 
                    small 
                    onClick={() => copyToClipboard(image)}
                  >
                    Copy
                  </Button>
                </div>
              </Card>
            ))}
          </div>
          
          {/* Vertical Thumbnails */}
          <div className="block-title">Vertical Thumbnails (Shorts/Reels)</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', padding: '20px' }}>
            {thumbnails.vertical.map((image, index) => (
              <Card key={index}>
                <img 
                  src={`data:image/png;base64,${image}`} 
                  alt={`Vertical thumbnail ${index + 1}`}
                  style={{ width: '100%', height: 'auto', borderRadius: '8px' }}
                />
                <div style={{ padding: '10px', display: 'flex', gap: '10px' }}>
                  <Button 
                    small 
                    fill
                    onClick={() => downloadImage(image, `vertical_thumbnail_${index + 1}.png`)}
                  >
                    Download
                  </Button>
                  <Button 
                    small 
                    onClick={() => copyToClipboard(image)}
                  >
                    Copy
                  </Button>
                </div>
              </Card>
            ))}
          </div>
          
          {thumbnails.horizontal.length === 0 && thumbnails.vertical.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p>No thumbnails generated yet. Please try again.</p>
              <Button fill onClick={() => setCurrentStep(2)}>
                Back to Settings
              </Button>
            </div>
          )}
        </Block>
      )}
      
      {/* Toast functionality temporarily replaced with alerts for MVP */}

    </Page>
  );
};

export default ThumbnailGenerator;
