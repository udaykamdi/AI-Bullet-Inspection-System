// Dynamic port detection
async function findServerPort() {
    const ports = [8000, 3000, 5000, 4000, 9000]; // Common ports to try

    for (const port of ports) {
        try {
            const response = await fetch(`http://localhost:${port}/api/health`, {
                method: 'GET',
                signal: AbortSignal.timeout(1000) // 1 second timeout
            });
            if (response.ok) {
                return port;
            }
        } catch (error) {
            // Port not available, try next
            continue;
        }
    }

    // Fallback to default port
    return 8000;
}

// Initialize API base URL dynamically
let API_BASE_URL;
let UPLOAD_BASE_URL;
(async () => {
    const port = await findServerPort();
    API_BASE_URL = `http://localhost:${port}/api`;
    UPLOAD_BASE_URL = `http://localhost:${port}`;
    console.log(`Connected to server on port ${port}`);

    // Make API_BASE_URL available globally for React components
    window.API_BASE_URL = API_BASE_URL;
    window.UPLOAD_BASE_URL = UPLOAD_BASE_URL;
})();

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const resultsSection = document.getElementById('resultsSection');
const resultsContainer = document.getElementById('resultsContainer');
const filesGrid = document.getElementById('filesGrid');

// Event Listeners
uploadArea.addEventListener('click', () => fileInput.click());
uploadArea.addEventListener('dragover', handleDragOver);
uploadArea.addEventListener('dragleave', handleDragLeave);
uploadArea.addEventListener('drop', handleDrop);
fileInput.addEventListener('change', handleFileSelect);

// Initialize
loadUploadedFiles();

// Functions
function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');

    const files = e.dataTransfer.files;
    if (files.length > 0) {
        uploadFile(files[0]);
    }
}

function handleFileSelect(e) {
    const files = e.target.files;
    if (files.length > 0) {
        uploadFile(files[0]);
    }
}

async function uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/upload`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            showSuccess('File uploaded successfully!');
            displayResults(data.file);
            loadUploadedFiles();
        } else {
            showError(data.error || 'Upload failed');
        }
    } catch (error) {
        showError('Error uploading file: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function loadUploadedFiles() {
    try {
        const response = await fetch(`${API_BASE_URL}/files`);
        const data = await response.json();

        if (data.files) {
            displayFiles(data.files);
        }
    } catch (error) {
        showError('Error loading files: ' + error.message);
    }
}

function displayFiles(files) {
    filesGrid.innerHTML = '';

    if (files.length === 0) {
        filesGrid.innerHTML = '<p class="no-files">No files uploaded yet</p>';
        return;
    }

    files.forEach(file => {
        const fileCard = document.createElement('div');
        fileCard.className = 'file-card';

        const isVideo = file.filename.match(/\.(mp4|avi|mov)$/i);
        const previewSrc = isVideo 
            ? '' 
            : `${UPLOAD_BASE_URL}/uploads/${file.filename}`;

        fileCard.innerHTML = `
            ${isVideo 
                ? '<div class="file-preview video-placeholder">Video File</div>'
                : `<img src="${previewSrc}" alt="${file.filename}" class="file-preview" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22%3E%3Crect fill=%22%23ecf0f1%22 width=%22200%22 height=%22200%22/%3E%3Ctext fill=%22%237f8c8d%22 font-family=%22Arial%22 font-size=%2214%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22%3EImage Preview%3C/text%3E%3C/svg%3E'">`
            }
            <div class="file-info">
                <p class="file-name">${file.filename}</p>
                <p class="file-meta">
                    Size: ${formatFileSize(file.size)}<br>
                    Uploaded: ${new Date(file.created).toLocaleString()}
                </p>
                <div class="file-actions">
                    <button class="btn btn-danger" onclick="deleteFile('${file.filename}')">Delete</button>
                </div>
            </div>
        `;

        filesGrid.appendChild(fileCard);
    });
}

async function deleteFile(filename) {
    if (!confirm('Are you sure you want to delete this file?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/files/${filename}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            showSuccess('File deleted successfully!');
            loadUploadedFiles();
        } else {
            showError(data.error || 'Delete failed');
        }
    } catch (error) {
        showError('Error deleting file: ' + error.message);
    }
}

function displayResults(file) {
    resultsSection.style.display = 'block';
    resultsContainer.innerHTML = `
        <div class="result-item">
            <h3>Analysis Complete</h3>
            <p><strong>File:</strong> ${file.originalname}</p>
            <p><strong>Type:</strong> ${file.mimetype}</p>
            <p><strong>Size:</strong> ${formatFileSize(file.size)}</p>
            <p class="success-message">File processed successfully. AI analysis will be implemented in the next phase.</p>
        </div>
    `;
}

function showLoading() {
    uploadArea.innerHTML = `
        <div class="loading"></div>
        <p class="upload-text">Uploading...</p>
    `;
}

function hideLoading() {
    uploadArea.innerHTML = `
        <svg class="upload-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
        </svg>
        <p class="upload-text">Drag and drop files here or click to browse</p>
        <p class="upload-hint">Supports: JPG, PNG, GIF, WebP, MP4, AVI, MOV (Max 100MB)</p>
        <input type="file" id="fileInput" accept="image/*,video/*" hidden>
    `;
    // Reattach event listener to the new file input
    document.getElementById('fileInput').addEventListener('change', handleFileSelect);
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    document.querySelector('.upload-section').appendChild(errorDiv);
    setTimeout(() => errorDiv.remove(), 5000);
}

function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    document.querySelector('.upload-section').appendChild(successDiv);
    setTimeout(() => successDiv.remove(), 5000);
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
