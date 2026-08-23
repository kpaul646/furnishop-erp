const Queue = require('bull');
const emailService = require('./email.service');
const logger = require('../utils/logger');

const emailQueue = new Queue('email-queue', {
  redis: { host: process.env.REDIS_HOST || 'localhost', port: process.env.REDIS_PORT || 6379 }
});

emailQueue.process(async (job) => {
  const { to, subject, html } = job.data;
  await emailService.sendMail(to, subject, html);
  logger.info('Email sent via queue', { to, subject });
});

emailQueue.on('failed', (job, err) => {
  logger.error('Email job failed', { error: err.message, jobId: job.id });
});

async function queueEmail(to, subject, html) {
  await emailQueue.add({ to, subject, html }, { attempts: 3, backoff: 5000 });
}

module.exports = { queueEmail };
