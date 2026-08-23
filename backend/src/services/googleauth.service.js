const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

class GoogleAuthService {
  async verify(token) {
    try {
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      return { success: true, email: payload.email, name: payload.name, picture: payload.picture };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = new GoogleAuthService();
