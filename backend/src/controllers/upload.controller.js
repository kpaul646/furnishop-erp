const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

class UploadController {
  async uploadProfilePicture(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, error: 'No file uploaded' });
      }
      
      const fileUrl = '/uploads/' + req.file.filename;
      
      // Update user profile with image URL
      await db('users')
        .where({ id: req.user.sub })
        .update({ profile_image: fileUrl });
      
      res.json({ 
        success: true, 
        data: { imageUrl: fileUrl } 
      });
    } catch (error) {
      console.error('Upload error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async uploadProductImage(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, error: 'No file uploaded' });
      }
      
      const fileUrl = '/uploads/' + req.file.filename;
      
      res.json({ 
        success: true, 
        data: { imageUrl: fileUrl } 
      });
    } catch (error) {
      console.error('Upload error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = { upload, UploadController: new UploadController() };
