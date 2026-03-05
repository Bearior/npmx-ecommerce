const registerV1 = require("./crud/register.v1");
const loginV1 = require("./crud/login.v1");
const logoutV1 = require("./crud/logout.v1");
const forgotPasswordV1 = require("./crud/forgotPassword.v1");
const resetPasswordV1 = require("./crud/resetPassword.v1");
const getProfileV1 = require("./crud/getProfile.v1");
const updateProfileV1 = require("./crud/updateProfile.v1");
const changePasswordV1 = require("./crud/changePassword.v1");

exports.register = registerV1;
exports.login = loginV1;
exports.logout = logoutV1;
exports.forgotPassword = forgotPasswordV1;
exports.resetPassword = resetPasswordV1;
exports.getProfile = getProfileV1;
exports.updateProfile = updateProfileV1;
exports.changePassword = changePasswordV1;
