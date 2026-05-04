'use client'

export function TestPage() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold mb-4">AgencyOS AI Dashboard</h1>
      <p className="text-lg mb-4">If you can see this, the app is working!</p>

      <div className="space-y-4">
        <div className="p-4 border rounded-lg bg-green-50 dark:bg-green-900/20">
          <h2 className="font-semibold text-green-900 dark:text-green-100">✅ System Status: Running</h2>
          <p className="text-sm text-green-700 dark:text-green-300">Your AgencyOS AI is ready to use</p>
        </div>

        <div className="p-4 border rounded-lg">
          <h3 className="font-semibold mb-2">Next Steps:</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Add your OpenAI API key to .env.local</li>
            <li>Add your Anthropic API key to .env.local</li>
            <li>Restart the server: npm run dev</li>
            <li>Create an account or log in</li>
            <li>Start using the AI agents!</li>
          </ol>
        </div>

        <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-900/20">
          <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Documentation:</h3>
          <ul className="text-sm space-y-1 text-blue-700 dark:text-blue-300">
            <li>• Read GETTING_STARTED.md for full setup guide</li>
            <li>• Read PROJECT_COMPLETE.md for overview</li>
            <li>• Read IMPLEMENTATION_STATUS.md for technical details</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
