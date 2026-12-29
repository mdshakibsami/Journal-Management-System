import { formatDate } from "./articleEmails.js";

export const reviewerInvitationEmail = ({
  reviewerName,
  articleTitle,
  abstract,
  invitationDeadline,
  reviewDeadline,
  reviewLink,
}) => `
  <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
    <h3>Dear ${reviewerName},</h3>
    <p>You have been invited to review the article titled "<strong>${articleTitle}</strong>".</p>
    <p><strong>Abstract:</strong> ${abstract}</p>
    <p>Please log in to your <strong>review dashboard</strong> and either accept or reject this review request.</p>
    <ul>
      <li><strong>Invitation Deadline:</strong> ${formatDate(invitationDeadline)}</li>
      <li><strong>Review Deadline:</strong> ${formatDate(reviewDeadline)}</li>
    </ul>
    <p style="text-align:center; margin-top: 20px;">
      <a href="${reviewLink}" style="display:inline-block; background:#4f46e5; color:#fff; text-decoration:none; padding:12px 24px; border-radius:6px; font-weight:bold;">
        Go to Review Dashboard
      </a>
    </p>
    <p style="margin-top: 24px; font-size: 0.85em; color: #555;">
      If you did not expect this invitation, you can safely ignore this email.
    </p>
  </div>
`;

export const reviewInvitationResponseEmail = ({
  editorName,
  reviewerName,
  articleTitle,
  response,
  responseText,
  reviewDeadline,
}) => `
  <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
    <h3>Dear ${editorName},</h3>
    <p>Reviewer <strong>${reviewerName}</strong> has <strong>${responseText}</strong> the review invitation for the article <strong>"${articleTitle}"</strong>.</p>
    ${
      response === "accepted"
        ? `
      <div style="margin: 20px 0; padding: 15px; background: #dcfce7; border-left: 4px solid #22c55e;">
        <p><strong>Status:</strong> The reviewer has accepted and will submit their review by <strong>${formatDate(reviewDeadline)}</strong>.</p>
      </div>
    `
        : `
      <div style="margin: 20px 0; padding: 15px; background: #fee2e2; border-left: 4px solid #ef4444;">
        <p><strong>Status:</strong> The reviewer has declined this review request. You may need to assign another reviewer.</p>
      </div>
    `
    }
    <p style="margin-top: 24px; font-size: 0.85em; color: #555;">
      This is an automated email from the Journal Management System.
    </p>
  </div>
`;

export const reviewNotificationEmail = ({
  editorName,
  reviewerName,
  articleTitle,
  recommendationText,
  commentsToAuthor,
  commentsToEditor,
  isUpdate = false,
}) => `
  <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
    <h3>Dear ${editorName},</h3>
    <p>Reviewer <strong>${reviewerName}</strong> has ${
      isUpdate ? "updated their review" : "submitted a review"
    } for the article <strong>"${articleTitle}"</strong>.</p>
    <div style="margin: 20px 0; padding: 15px; background: #f3f4f6; border-left: 4px solid #4f46e5;">
      <p><strong>Recommendation:</strong> ${recommendationText}</p>
      ${
        commentsToAuthor
          ? `<p><strong>Comments to Author:</strong></p><p>${commentsToAuthor}</p>`
          : ""
      }
      ${
        commentsToEditor
          ? `<p><strong>Comments to Editor (Private):</strong></p><p>${commentsToEditor}</p>`
          : ""
      }
    </div>
    <p>Please log in to your editor dashboard to view the ${
      isUpdate ? "updated review" : "complete review"
    } details.</p>
    <p style="margin-top: 24px; font-size: 0.85em; color: #555;">
      This is an automated email from the Journal Management System.
    </p>
  </div>
`;

export { formatDate };
