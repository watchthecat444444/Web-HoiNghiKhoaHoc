const express = require("express");
const requireAuth = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const ctrl = require("../controllers/adminController");

const router = express.Router();
router.use(requireAuth);
router.use(requireRole(["admin"]));

router.get("/users", ctrl.listUsers);
router.get("/users/:id", ctrl.getUser);
router.put("/users/:id/role", ctrl.updateUserRole);
router.put("/users/:id/meta", ctrl.updateUserMeta);
router.delete("/users/:id", ctrl.deleteUser);
router.get("/orgs", ctrl.listOrganizations);
router.post("/orgs", ctrl.createOrganization);
router.get("/fields", ctrl.listFields);
router.post("/fields", ctrl.createField);
router.get("/membership-requests", ctrl.listMembershipRequests);
router.post("/membership-requests/:id/decision", ctrl.decideMembershipRequest);

module.exports = router;
