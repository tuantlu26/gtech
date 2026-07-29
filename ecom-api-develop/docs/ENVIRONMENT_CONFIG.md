# Environment Configuration for File Upload

This document outlines the environment variables required for the bus image upload functionality.

## Digital Ocean Spaces Configuration

Add the following environment variables to your `.env` file:

```bash
# Digital Ocean Spaces Configuration (for file uploads)
DO_SPACES_ENDPOINT=https://nyc3.digitaloceanspaces.com
DO_SPACES_REGION=nyc3
DO_SPACES_BUCKET_NAME=your-bucket-name
DO_SPACES_ACCESS_KEY_ID=your-access-key-id
DO_SPACES_SECRET_ACCESS_KEY=your-secret-access-key
DO_SPACES_CDN_URL=https://your-bucket-name.nyc3.cdn.digitaloceanspaces.com
```

## Configuration Details

### DO_SPACES_ENDPOINT
- The endpoint URL for your Digital Ocean Spaces region
- Format: `https://{region}.digitaloceanspaces.com`
- Example: `https://nyc3.digitaloceanspaces.com`

### DO_SPACES_REGION
- The region where your Space is located
- Common values: `nyc1`, `nyc3`, `ams3`, `sgp1`, `sfo3`, `fra1`

### DO_SPACES_BUCKET_NAME
- The name of your Digital Ocean Space
- Must be unique globally

### DO_SPACES_ACCESS_KEY_ID & DO_SPACES_SECRET_ACCESS_KEY
- Your Digital Ocean Spaces API credentials
- Generate these in the Digital Ocean control panel under API > Spaces Keys

### DO_SPACES_CDN_URL
- The CDN URL for faster image delivery
- Format: `https://{bucket-name}.{region}.cdn.digitaloceanspaces.com`
- Optional but recommended for production

## Setting up Digital Ocean Spaces

1. Create a Space in the Digital Ocean control panel
2. Generate Spaces access keys in API > Spaces Keys
3. Configure CORS settings if needed for browser uploads
4. Enable CDN for better performance (optional)

## Security Notes

- Keep your access keys secure and never commit them to version control
- Use environment-specific configurations
- Consider using IAM policies to limit access permissions
- Regularly rotate your access keys