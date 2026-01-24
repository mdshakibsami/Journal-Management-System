# Middleware Architecture & Configuration

## Overview
The application uses a layered middleware architecture for authentication, file uploads, error handling, and general request processing.

---

## 1. File Upload Middleware

### **[multer.article.js](server/src/middlewares/multer.article.js)**

**Purpose:** Handle article-related file uploads (manuscript, proof copy, cover images)

#### Configuration Details:
```javascript
// Upload directory: /uploads/article
const uploadDirectory = path.join(process.cwd(), "uploads/article");

// Storage configuration
- Destination: Disk storage in /uploads/article
- Filename: Auto-generated with timestamp
  Example: "research-paper-1705954234.pdf"
- Auto-creates directory if not exists

// File size limits
- Max file size: 5MB (5 * 1024 * 1024 bytes)

// File filter rules
┌─────────────────────────────────────┐
│ Field Name    │ Accepted Types      │
├─────────────────────────────────────┤
│ manuscript    │ PDF only            │
│ proofCopy     │ PDF only            │
│ cover         │ All image/* types   │
└─────────────────────────────────────┘
```

#### Usage in Routes:
```javascript
// Single file upload
router.post(
  "/accepted/:id/proof-copy",
  verifyJWT,
  adminMiddleware,
  uploadArticle.single("proofCopy"),  // Field name must match
  uploadProofCopyController
);

// Multiple files
uploadArticle.fields([
  { name: "manuscript", maxCount: 1 },
  { name: "cover", maxCount: 1 }
])
```

---

## 2. Authentication Middleware

### **[authMiddleware.js](server/src/middlewares/authMiddleware.js)**

#### A. JWT Verification - `verifyJWT`

**Purpose:** Verify JWT token from request headers or cookies

**Token Sources (in order):**
1. Cookie: `req.cookies.accessToken`
2. Header: `Authorization: Bearer <token>`

**Process:**
```javascript
1. Extract token from cookies or Authorization header
2. Verify token using ACCESS_TOKEN_SECRET
3. Decode JWT to get user ID
4. Fetch user from database (exclude password & refreshToken)
5. Attach user object to req.user
6. Call next() to proceed
```

**Error Handling:**
- 401: Missing token
- 401: Invalid token signature
- 401: Token expired
- 401: User not found in database

**Example Usage:**
```javascript
router.get(
  "/accepted/:id",
  verifyJWT,           // Must run first
  adminMiddleware,     // Uses req.user from verifyJWT
  getAcceptedArticlesDetailsController
);
```

#### B. Admin Authorization - `adminMiddleware`

**Requirements:**
- Must run AFTER `verifyJWT` (depends on req.user)
- Checks `req.user.role === "admin"`

**Error:** 403 Forbidden if not admin

#### C. Editor/Admin Authorization - `editorOrAdminMiddleware`

**Requirements:**
- Must run AFTER `verifyJWT`
- Allows users with role "admin" OR "editor"

**Error:** 403 Forbidden if neither admin nor editor

---

## 3. Global Error Handler Middleware

### **[errorHandler.js](server/src/middlewares/errorHandler.js)**

**Purpose:** Centralized error handling for all errors in the application

**Error Types Handled:**

#### A. Custom ApiError
```javascript
Throws: new ApiError(statusCode, message, errors)
Returns: Custom error response with exact status code
```

#### B. JWT Errors
- `JsonWebTokenError` → 401 (Invalid token)
- `TokenExpiredError` → 401 (Token expired)

#### C. Mongoose Validation Errors
```javascript
Returns detailed validation errors:
{
  path: "fieldName",
  message: "Validation message",
  kind: "validation type",
  value: "invalid value"
}
```

#### D. Mongoose CastError (Invalid ObjectId)
```javascript
Returns: 400 Bad Request with field details
Example: Invalid 24-char ObjectId in path parameter
```

#### E. MongoDB Duplicate Key Error (11000)
```javascript
Returns: 409 Conflict
Includes: Field name and duplicate value
```

#### F. Mongoose VersionError
```javascript
Returns: 409 Conflict (document update conflict)
For: Optimistic concurrency issues
```

#### G. Development Mode
```javascript
In NODE_ENV="development":
- Include full stack trace in response
- Helpful for debugging
```

**Response Format:**
```javascript
{
  success: false,
  message: "Error message",
  data: null,
  errors: [/* detailed error array */],
  stack: "..." // Only in development
}
```

---

## 4. Express Middleware Stack

### **[app.js](server/src/app.js) - Middleware Order**

```
Request → CORS
        → Helmet (security headers)
        → Morgan (logging)
        → express.json (body parser - 16KB limit)
        → express.urlencoded (form parser - 16KB limit)
        → cookieParser (cookie extraction)
        → Static files (/uploads served publicly)
        → Routes
        → 404 handler
        → Global error handler → Response
```

#### Specific Configurations:

**CORS Setup:**
```javascript
- Origin: process.env.FRONTEND_URL
- Methods: GET, POST, PUT, DELETE
- Credentials: true (send cookies)
```

**Body/Form Size Limits:**
```javascript
- JSON: 16KB limit
- URLEncoded: 16KB limit
- File uploads: 5MB limit (via multer)
```

**Static Files:**
```javascript
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
// Serves: http://localhost:5000/uploads/article/filename.pdf
```

---

## 5. Proof Copy Upload Flow

### **Complete Middleware Chain for Upload**

```
POST /admin/accepted/:id/proof-copy
  ↓
1. verifyJWT middleware
   - Extracts & validates JWT token
   - Fetches user from database
   - Attaches to req.user
   ↓
2. adminMiddleware
   - Checks req.user.role === "admin"
   - Denies access if not admin
   ↓
3. uploadArticle.single("proofCopy")
   - Checks field name matches "proofCopy"
   - Validates file is PDF (MIME type)
   - Checks file size ≤ 5MB
   - Saves to /uploads/article/
   - Attaches filename to req.file
   ↓
4. uploadProofCopyController
   - Checks req.file exists
   - Finds article by ID
   - Validates status is "accepted"
   - Deletes old proof copy if exists
   - Saves new filename to database
   - Returns article with updated proofCopyFile
   ↓
5. Global error handler (if error occurs)
   - Catches multer errors (file type, size)
   - Returns 400 Bad Request with error message
```

---

## 6. Key Security Features

✅ **JWT Token Validation:** Prevents unauthorized API access
✅ **Role-Based Access Control:** Admin/Editor specific routes
✅ **File Type Validation:** Only PDF for manuscripts/proof copies
✅ **File Size Limits:** Prevents large file uploads
✅ **CORS Protection:** Only frontend origin allowed
✅ **Cookie Security:** HttpOnly, Secure flags (if configured)
✅ **Error Sanitization:** No sensitive info in error messages
✅ **Helmet.js:** Security headers (Content-Security-Policy, etc.)

---

## 7. Environment Variables Required

```bash
ACCESS_TOKEN_SECRET=your_jwt_secret_key
FRONTEND_URL=http://localhost:5173  # For CORS
NODE_ENV=development                # For detailed errors
```

---

## 8. Common Error Scenarios

| Scenario | Middleware | Status | Response |
|----------|-----------|--------|----------|
| Missing token | verifyJWT | 401 | "Unauthorized request" |
| Expired token | verifyJWT | 401 | "Token expired" |
| Not admin | adminMiddleware | 403 | "Not authorized to perform this action" |
| Wrong file type | uploadArticle | 400 | "File must be a PDF" |
| File > 5MB | uploadArticle | 413 | "File too large" |
| Invalid ObjectId | errorHandler | 400 | "Invalid parameter" |
| Duplicate user | errorHandler | 409 | "Duplicate key error" |

---

## 9. Usage Example - Proof Copy Upload

**Frontend Request:**
```javascript
const formData = new FormData();
formData.append("proofCopy", pdfFile); // Field name MUST match

const response = await axiosApi.post(
  `/admin/accepted/${articleId}/proof-copy`,
  formData,
  { headers: { "Content-Type": "multipart/form-data" } }
);
```

**Backend Route:**
```javascript
router.post(
  "/accepted/:id/proof-copy",
  verifyJWT,              // 1. Verify user
  adminMiddleware,        // 2. Check admin role
  uploadArticle.single("proofCopy"),  // 3. Handle file
  uploadProofCopyController  // 4. Process upload
);
```

**File Saved Location:**
```
/uploads/article/proof-copy-1705954234.pdf
```

**Database Storage:**
```javascript
article.proofCopyFile = "proof-copy-1705954234.pdf"
```

**Public Access URL:**
```
http://localhost:5000/uploads/article/proof-copy-1705954234.pdf
```
