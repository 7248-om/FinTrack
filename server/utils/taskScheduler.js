// server/utils/taskScheduler.js
import cron from 'node-cron';
import User from '../models/User.js';

class TaskScheduler {
  constructor() {
    this.tasks = new Map();
    this.isRunning = false;
  }

  // Start all scheduled tasks
  start() {
    if (this.isRunning) {
      console.log('⏰ Task scheduler is already running');
      return;
    }

    console.log('🚀 Starting task scheduler...');
    
    // Clean up expired demo users every 30 minutes
    this.scheduleTask('cleanup-demo-users', '*/30 * * * *', this.cleanupExpiredDemoUsers);
    
    // Clean up old audit logs every day at 2 AM
    this.scheduleTask('cleanup-audit-logs', '0 2 * * *', this.cleanupOldAuditLogs);
    
    // Generate daily insights every day at 6 AM (for production)
    if (process.env.NODE_ENV === 'production') {
      this.scheduleTask('generate-insights', '0 6 * * *', this.generateDailyInsights);
    }
    
    this.isRunning = true;
    console.log('✅ Task scheduler started successfully');
  }

  // Stop all scheduled tasks
  stop() {
    if (!this.isRunning) {
      console.log('⏸️ Task scheduler is not running');
      return;
    }

    console.log('🛑 Stopping task scheduler...');
    
    this.tasks.forEach((task, name) => {
      if (task && typeof task.destroy === 'function') {
        task.destroy();
        console.log(`❌ Stopped task: ${name}`);
      }
    });
    
    this.tasks.clear();
    this.isRunning = false;
    console.log('✅ Task scheduler stopped successfully');
  }

  // Schedule a new task
  scheduleTask(name, cronExpression, taskFunction) {
    if (this.tasks.has(name)) {
      console.log(`⚠️ Task ${name} is already scheduled`);
      return;
    }

    try {
      const task = cron.schedule(cronExpression, async () => {
        console.log(`⚡ Running task: ${name}`);
        try {
          await taskFunction();
          console.log(`✅ Task completed: ${name}`);
        } catch (error) {
          console.error(`❌ Task failed: ${name}`, error);
        }
      }, {
        scheduled: false,
        timezone: process.env.TIMEZONE || 'UTC'
      });

      task.start();
      this.tasks.set(name, task);
      console.log(`📅 Scheduled task: ${name} (${cronExpression})`);
    } catch (error) {
      console.error(`❌ Failed to schedule task ${name}:`, error);
    }
  }

  // Clean up expired demo users
  async cleanupExpiredDemoUsers() {
    try {
      console.log('🧹 Starting demo user cleanup...');
      
      const deletedCount = await User.cleanupExpiredDemoUsers();
      
      if (deletedCount > 0) {
        console.log(`🗑️ Cleaned up ${deletedCount} expired demo users`);
      } else {
        console.log('✨ No expired demo users to clean up');
      }
      
      // Also log current demo user stats
      const activeDemoUsers = await User.countDocuments({
        isDemo: true,
        demoExpiresAt: { $gt: new Date() }
      });
      
      console.log(`📊 Active demo users: ${activeDemoUsers}`);
      
    } catch (error) {
      console.error('❌ Error during demo user cleanup:', error);
      throw error;
    }
  }

  // Clean up old audit logs (keep only last 90 days)
  async cleanupOldAuditLogs() {
    try {
      console.log('🧹 Starting audit log cleanup...');
      
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      
      // Dynamically import AuditLog to avoid circular dependencies
      const { default: AuditLog } = await import('../models/AuditLog.js');
      
      const result = await AuditLog.deleteMany({
        timestamp: { $lt: ninetyDaysAgo }
      });
      
      if (result.deletedCount > 0) {
        console.log(`🗑️ Cleaned up ${result.deletedCount} old audit logs`);
      } else {
        console.log('✨ No old audit logs to clean up');
      }
      
    } catch (error) {
      console.error('❌ Error during audit log cleanup:', error);
      throw error;
    }
  }

  // Generate daily AI insights (placeholder for future ML integration)
  async generateDailyInsights() {
    try {
      console.log('🤖 Generating daily insights...');
      
      // This would integrate with your ML service
      // For now, it's a placeholder
      
      const activeUsers = await User.countDocuments({ 
        isActive: true, 
        isDemo: false 
      });
      
      console.log(`📈 Generated insights for ${activeUsers} active users`);
      
    } catch (error) {
      console.error('❌ Error generating daily insights:', error);
      throw error;
    }
  }

  // Run a task immediately (for testing/manual execution)
  async runTaskNow(taskName) {
    console.log(`🎯 Running task immediately: ${taskName}`);
    
    try {
      switch (taskName) {
        case 'cleanup-demo-users':
          await this.cleanupExpiredDemoUsers();
          break;
        case 'cleanup-audit-logs':
          await this.cleanupOldAuditLogs();
          break;
        case 'generate-insights':
          await this.generateDailyInsights();
          break;
        default:
          throw new Error(`Unknown task: ${taskName}`);
      }
      
      console.log(`✅ Task completed immediately: ${taskName}`);
    } catch (error) {
      console.error(`❌ Task failed: ${taskName}`, error);
      throw error;
    }
  }

  // Get status of all tasks
  getStatus() {
    return {
      running: this.isRunning,
      taskCount: this.tasks.size,
      tasks: Array.from(this.tasks.keys())
    };
  }
}

// Create singleton instance
const taskScheduler = new TaskScheduler();

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('📨 Received SIGTERM, stopping task scheduler...');
  taskScheduler.stop();
});

process.on('SIGINT', () => {
  console.log('📨 Received SIGINT, stopping task scheduler...');
  taskScheduler.stop();
});

export default taskScheduler;