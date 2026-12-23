# Demo preparation

The current application is a local prototype. The following walkthrough demonstrates its implemented features only. Record the final video after the cloud requirements are complete and verify that the narration matches the deployed application.

## Prepare

1. Run `node scripts/create-demo-files.js` from the project directory.
2. Run `npm start` and open http://localhost:3000.
3. Keep the generated `demo-files` folder available in the file picker.

## Suggested 2 to 3 minute recording

| Time | Show | Talking points |
| --- | --- | --- |
| 0:00–0:20 | Dashboard | CampusDrive helps ABES clubs organize documents. Explain the current scope honestly. |
| 0:20–0:45 | Upload Workshop Notes.pdf | Show the file list, storage meter and PDF preview. |
| 0:45–1:15 | Upload Club Agenda.pdf from version-1 through version-4 | Open Versions and show that the latest three are retained. Restore a retained version. |
| 1:15–1:40 | Activity and Storage usage | Explain the session activity log and storage history. Delete a file and show the updated usage. |
| 1:40–2:05 | Architecture diagram and /health | Explain the local implementation and the proposed cloud layers. Show the health JSON. |
| 2:05–2:30 | Final deployed features, when available | Show tenant separation, sharing expiry and cloud persistence only after they work. |

For the final submission, record the deployed application and upload the video to an approved viewing location. Verify the evaluator can open the link.

## Submission checklist

- Student name, roll number and section
- Problem 3 selected
- Frontend and backend health URLs verified
- Public repository URL and genuine commit history
- Architecture PNG reflecting the deployed system
- Actual cloud services and free plans recorded
- Working evaluator test login
- Video link with viewing access
- Accurate AI-use declaration and individual-work declaration

The supplied schedule lists 20 December 2026 as the deadline. Do not backdate commits or claim work was completed within the assessment window unless that is true. Ask the coordinator about any permitted late work.
