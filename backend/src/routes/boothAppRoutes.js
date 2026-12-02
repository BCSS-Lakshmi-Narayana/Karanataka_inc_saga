/**
 * boothAppRoutes — Booth Coordinator mobile app API.  Mounted at /api/booth-app.
 *
 * Two kinds of caller, two kinds of token:
 *   /auth/login, then everything else under /api/booth-app/*  → coordinator token
 *       (issued by POST /auth/login; a Saga web token is rejected here)
 *   /api/booth-app/admin/*                                     → Saga web token
 *       (superadmin / admin; manages coordinators and surveys and reads the
 *        data the app sends back)
 *
 * See controllers/boothAppController.js; API reference and Postman collection
 * in docs/booth_app/ at the repo root.
 */
const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const c = require('../controllers/boothAppController');

const router = express.Router();

/* ── Saga admin (web login) — declared first so /admin/* never hits the coordinator guard ── */
const admin = express.Router();
admin.use(protect, authorize('superadmin', 'super_admin', 'admin'));
admin.get('/seats', c.adminSeats);
admin.get('/coordinators', c.listCoordinators);
admin.post('/coordinators', c.createCoordinator);
admin.put('/coordinators/:id', c.updateCoordinator);
admin.delete('/coordinators/:id', c.deactivateCoordinator);
admin.get('/surveys', c.listSurveys);
admin.post('/surveys', c.createSurvey);
admin.put('/surveys/:id', c.updateSurvey);
admin.get('/surveys/:id/responses', c.surveyResponses);
admin.get('/progress', c.adminProgress);
admin.get('/additions', c.adminAdditions);
admin.get('/activity', c.adminActivity);
router.use('/admin', admin);

/* ── Booth Coordinator app ───────────────────────────────────────── */
router.post('/auth/login', c.login);
router.use(c.protectCoordinator);
router.get('/me', c.me);
router.post('/auth/change-password', c.changePassword);
router.get('/booths', c.myBooths);
router.get('/booths/:part/dashboard', c.boothDashboard);
router.get('/booths/:part/voters', c.boothVoters);
router.post('/booths/:part/voters', c.addVoter);
router.get('/booths/:part/additions', c.listAdditions);
router.get('/booths/:part/households', c.households);
router.get('/booths/:part/report', c.boothReport);
router.post('/voters/status/bulk', c.bulkVoterStatus);
router.get('/voters/:voterRef', c.voterDetail);
router.put('/voters/:voterRef/status', c.updateVoterStatus);
router.get('/surveys', c.mySurveys);
router.post('/surveys/:surveyId/responses', c.submitSurvey);
router.post('/activity', c.logActivity);
router.get('/activity', c.myActivity);
router.get('/seat/issues', c.seatIssues);

module.exports = router;
