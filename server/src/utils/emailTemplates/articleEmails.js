const formatDate = (date) =>
  date instanceof Date ? date.toLocaleDateString() : String(date ?? "");

export const articleRevisedReviewerEmail = ({
  reviewerName,
  articleTitle,
  version,
}) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #2563eb;">Article Revision Submitted</h2>
    <p>Dear ${reviewerName || "Reviewer"},</p>
    <p>The author has submitted a revised version of the article you previously reviewed:</p>
    <div style="background-color: #f3f4f6; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0;">
      <h4 style="margin: 0 0 10px 0; color: #1f2937;">${articleTitle}</h4>
      <p style="margin: 0; color: #4b5563;">Version: ${version}</p>
    </div>
    <p>Please log in to the system to review the updated manuscript at your earliest convenience.</p>
    <p>Thank you for your continued contribution to the peer review process.</p>
    <p>Best regards,<br/>Editorial Team</p>
  </div>
`;

export const articleAcceptedEmail = ({ authorName, articleTitle }) => `
  <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
    <h2 style="color: #22c55e;">🎉 Congratulations, ${authorName}!</h2>
    <p>We are delighted to inform you that your article <strong>"${articleTitle}"</strong> has been <strong>accepted for publication</strong>!</p>
    <div style="margin: 20px 0; padding: 15px; background: #dcfce7; border-left: 4px solid #22c55e;">
      <p><strong>Next Steps:</strong></p>
      <ol style="margin: 10px 0; padding-left: 20px;">
        <li>Please <strong>review and sign the publication contract</strong> (attached or available in your dashboard)</li>
        <li>Upload the <strong>proof copy</strong> of your manuscript with any final corrections</li>
        <li>Submit the signed contract along with the proof copy</li>
      </ol>
    </div>
    <p><strong>What happens next?</strong></p>
    <ul style="margin: 10px 0; padding-left: 20px;">
      <li>Our production team will process your proof copy</li>
      <li>Your article will be assigned to the next available issue</li>
      <li>You will be notified once your article is published</li>
      <li>Your article will be available online and in print</li>
    </ul>
    <p style="margin-top: 24px; color: #555;">Please log in to your author dashboard to access the contract and submit the proof copy.</p>
    <p style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #ddd; font-size: 0.9em; color: #666;">
      If you have any questions regarding the publication process or need assistance with the contract and proof copy submission, please contact our editorial team.
    </p>
    <p style="margin-top: 16px; font-size: 0.85em; color: #999;">This is an automated email from the Journal Management System.</p>
  </div>
`;

export const publicationContractEmail = ({
  authorName,
  articleTitle,
  authorNames,
  deadline,
}) => `
  <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
    <h3>Publication Contract Agreement</h3>
    <p>Dear ${authorName},</p>
    <p>As your article <strong>"${articleTitle}"</strong> has been accepted for publication, we require you to review and sign the publication contract below.</p>
    <div style="margin: 20px 0; padding: 20px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px;">
      <h4 style="margin-top: 0;">PUBLICATION CONTRACT</h4>
      <p><strong>Article Title:</strong> ${articleTitle}</p>
      <p><strong>Authors:</strong> ${authorNames}</p>
      <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
      <h5>Terms of Agreement:</h5>
      <ol style="font-size: 0.95em; line-height: 1.8;">
        <li>The author(s) grant the journal exclusive publication rights for the submitted article.</li>
        <li>The author(s) confirm that the article is original and has not been previously published.</li>
        <li>The author(s) agree to the editing and publication process as outlined by the journal.</li>
        <li>The author(s) retain the right to use the article for academic and non-commercial purposes.</li>
        <li>The author(s) acknowledge receipt of the publication contract and agree to its terms.</li>
      </ol>
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
      <p><strong>Signature:</strong> _____________________</p>
      <p><strong>Date:</strong> _____________________</p>
    </div>
    <div style="margin: 20px 0; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b;">
      <p><strong>⚠️ Important:</strong></p>
      <ul style="margin: 10px 0; padding-left: 20px;">
        <li>Print and sign this contract, or sign it digitally if available</li>
        <li>Return the signed contract along with your proof copy</li>
        <li>Submission deadline: ${deadline} (14 days from now)</li>
      </ul>
    </div>
    <p style="margin-top: 24px; color: #555;">Please log in to your author dashboard to upload the signed contract and proof copy.</p>
    <p style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #ddd; font-size: 0.9em; color: #666;">
      If you have any questions regarding the publication process or need clarification on any terms, please contact our editorial office immediately. We are here to help!
    </p>
    <p style="margin-top: 16px; font-size: 0.85em; color: #999;">This is an automated email from the Journal Management System.</p>
  </div>
`;

export const articleRevisionRequestedEmail = ({
  authorName,
  articleTitle,
  message,
}) => `
  <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
    <h3>Dear ${authorName},</h3>
    <p>Your article <strong>"${articleTitle}"</strong> has been reviewed and requires revisions before it can be accepted.</p>
    <div style="margin: 20px 0; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b;">
      <p><strong>Editor's Comments:</strong></p>
      <p style="white-space: pre-wrap; font-style: italic;">${message}</p>
    </div>
    <p>Please make the necessary revisions and resubmit your article. Once you have completed the revisions, you can update your article through your author dashboard.</p>
    <p style="margin-top: 24px; font-size: 0.85em; color: #555;">
      If you have any questions or need clarification on the required revisions, please contact the editor.
    </p>
    <p style="margin-top: 24px; font-size: 0.85em; color: #555;">This is an automated email from the Journal Management System.</p>
  </div>
`;

export const articleRejectedEmail = ({
  authorName,
  articleTitle,
  message,
}) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #dc2626;">Article Rejection Notice</h2>
    <p>Dear ${authorName},</p>
    <p>We regret to inform you that your article titled <strong>"${articleTitle}"</strong> has been rejected after careful review.</p>
    <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0;">
      <h4 style="margin: 0 0 10px 0; color: #991b1b;">Editor's Comments:</h4>
      <p style="margin: 0; color: #7f1d1d;">${message}</p>
    </div>
    <p>We encourage you to consider the feedback provided and you are welcome to submit a revised manuscript or a new submission in the future.</p>
    <p>Thank you for considering our journal for your research.</p>
    <p>Best regards,<br/>Editorial Team</p>
  </div>
`;

export { formatDate };
