import React, { useState } from 'react';
import { Block, Button, Tabs, Tab, Card } from 'framework7-react';

const ThumbnailGallery = ({ thumbnails, onBack }) => {
  const [activeTab, setActiveTab] = useState('horizontal');

  const downloadImage = (imageData, filename) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${imageData}`;
    link.download = filename;
    link.click();
  };

  const copyToClipboard = async (imageData) => {
    try {
      const response = await fetch(`data:image/png;base64,${imageData}`);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      // Show success toast
    } catch (err) {
      console.error('Failed to copy image:', err);
    }
  };

  const downloadAllAsZip = async () => {
    const allThumbnails = [...thumbnails.horizontal, ...thumbnails.vertical];
    
    try {
      const response = await fetch('http://localhost:8000/api/download-thumbnails-zip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(allThumbnails)
      });
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'thumbnails.zip';
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download ZIP:', error);
    }
  };

  const renderThumbnailGrid = (images, type) => (
    <div className="grid grid-cols-2 gap-4">
      {images.map((image, index) => (
        <Card key={index} className="thumbnail-card">
          <img 
            src={`data:image/png;base64,${image}`} 
            alt={`${type} thumbnail ${index + 1}`}
            className="w-full h-auto rounded"
          />
          <div className="card-footer">
            <Button 
              small 
              onClick={() => downloadImage(image, `${type}_thumbnail_${index + 1}.png`)}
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
  );

  return (
    <Block>
      <div className="toolbar-controls">
        <Button onClick={onBack}>← Back</Button>
        <Button fill onClick={downloadAllAsZip}>Download All ZIP</Button>
      </div>
      
      <Tabs>
        <Tab 
          id="horizontal" 
          active={activeTab === 'horizontal'}
          onClick={() => setActiveTab('horizontal')}
        >
          Horizontal Thumbnails
        </Tab>
        <Tab 
          id="vertical" 
          active={activeTab === 'vertical'}
          onClick={() => setActiveTab('vertical')}
        >
          Vertical Thumbnails  
        </Tab>
      </Tabs>
      
      <div className="tab-content">
        {activeTab === 'horizontal' && renderThumbnailGrid(thumbnails.horizontal, 'horizontal')}
        {activeTab === 'vertical' && renderThumbnailGrid(thumbnails.vertical, 'vertical')}
      </div>
    </Block>
  );
};

export default ThumbnailGallery;
