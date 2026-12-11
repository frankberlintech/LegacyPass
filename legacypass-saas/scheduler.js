const cron = require('node-cron');
const Task = require('./models/Task');
const { client } = require('./client'); // Update this line!

cron.schedule('0 8 * * *', async () => {
    console.log("Running daily reminder task...");
    
    const pendingTasks = await Task.find({ isCompleted: false });
    
    for (const task of pendingTasks) {
        try {
            const message = `🔔 *LegacyPass Reminder*\n\nHi! Just a friendly note to follow up on your task: *${task.taskName}*.\n\nReply 'DONE' to mark this as complete or 'STOP' to cancel all future reminders.`;
            
            await client.sendMessage(task.phoneNumber, message);
            
            // Artificial delay to prevent spam flags
            await new Promise(resolve => setTimeout(resolve, 3000)); 
            
        } catch (error) {
            console.error(`Failed to send reminder to ${task.phoneNumber}:`, error);
        }
    }
});