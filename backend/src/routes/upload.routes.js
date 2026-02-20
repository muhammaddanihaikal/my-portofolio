import { Router } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

const router = Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Check if Cloudinary is properly configured
const isCloudinaryConfigured = () => {
  return process.env.CLOUDINARY_CLOUD_NAME && 
         process.env.CLOUDINARY_API_KEY &&
         process.env.CLOUDINARY_API_SECRET &&
         process.env.CLOUDINARY_CLOUD_NAME !== 'your-cloud-name' &&
         process.env.CLOUDINARY_API_KEY !== 'your-api-key';
};

// Upload image to Cloudinary
router.post('/image', async (req, res) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({ error: 'Image data is required' });
    }

    // If Cloudinary is not configured, return the base64 data directly
    if (!isCloudinaryConfigured()) {
      const publicId = `img-${Date.now()}`;
      return res.json({
        url: image,
        public_id: publicId,
        message: 'Image uploaded (demo mode - no Cloudinary)'
      });
    }

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(image, {
      folder: 'portofolio-dani',
      resource_type: 'auto',
    });

    return res.json({
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (error) {
    console.error('Upload error:', error.message);
    // Fallback: return base64 directly on error
    if (req.body.image) {
      return res.json({
        url: req.body.image,
        public_id: `img-${Date.now()}`,
        message: 'Image uploaded (fallback mode)',
        error: error.message
      });
    }
    return res.status(500).json({ error: error.message });
  }
});

// Delete image from Cloudinary
router.delete('/image/:publicId', async (req, res) => {
  try {
    const { publicId } = req.params;

    // If Cloudinary is not configured, just return success
    if (!isCloudinaryConfigured()) {
      return res.json({ message: 'Image deleted (demo mode)', publicId });
    }

    const result = await cloudinary.uploader.destroy(publicId);

    res.json({ message: 'Image deleted successfully', result });
  } catch (error) {
    console.error('Delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
