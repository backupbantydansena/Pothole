const Complaint = require('../models/Complaint');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');

// @desc    Create a new complaint
// @route   POST api/complaints
// @access  Private (Citizen)
exports.createComplaint = async (req, res) => {
    try {
        const { title, description, category, lat, lng } = req.body;

        // Check if image is uploaded
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image' });
        }

        // Upload image to Cloudinary
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'pothole_reports',
        });

        // Create complaint
        const complaint = new Complaint({
            user: req.user.id,
            title,
            description,
            category,
            location: {
                lat,
                lng,
            },
            imageUrl: result.secure_url,
        });

        await complaint.save();

        // Remove file from local uploads folder
        fs.unlinkSync(req.file.path);

        res.status(201).json(complaint);
    } catch (err) {
        console.error(err.message);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path); // Cleanup on error
        }
        res.status(500).send('Server Error');
    }
};

// @desc    Get all complaints
// @route   GET api/complaints
// @access  Private
exports.getComplaints = async (req, res) => {
    try {
        // If admin, return all. If citizen, maybe return only theirs? 
        // Spec says "View complaints on map" for citizens, so likely all public complaints.
        const complaints = await Complaint.find().populate('user', 'name').sort({ createdAt: -1 });
        res.json(complaints);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get single complaint
// @route   GET api/complaints/:id
// @access  Private
exports.getComplaintById = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id).populate('user', 'name');
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }
        res.json(complaint);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};


// @desc    Update complaint status/department (Admin only)
// @route   PUT api/complaints/:id
// @access  Private (Admin)
exports.updateComplaint = async (req, res) => {
    try {
        const { status, department } = req.body;

        let complaint = await Complaint.findById(req.params.id);
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        // Check if user is admin (Middleware should handle this, but double check role if needed)
        // Assuming req.user.role is populated by auth middleware
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Update fields
        if (status) complaint.status = status;
        if (department) complaint.department = department;

        // Check for resolution proof upload
        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: 'resolution_proofs',
            });
            complaint.resolutionProofUrl = result.secure_url;
            fs.unlinkSync(req.file.path);
        }

        await complaint.save();
        res.json(complaint);

    } catch (err) {
        console.error(err.message);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).send('Server Error');
    }
};
