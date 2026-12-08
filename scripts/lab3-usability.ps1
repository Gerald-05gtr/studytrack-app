$ErrorActionPreference = "Stop"

$results = @()
$ratings = @()

function Read-Rating($question) {
    do {
        $answer = Read-Host "$question (1-5)"
    } until ($answer -match '^[1-5]$')

    return [int]$answer
}

$tasks = @(
    "Log in",
    "Create a valid task",
    "Identify confirmed status",
    "Create a duplicate task",
    "Understand rejection message",
    "Edit rejected task",
    "Search for a task",
    "Log out"
)

$questions = @(
    "Ease of navigation",
    "Ease of task creation",
    "Clarity of status indicators",
    "Clarity of rejection messages",
    "Overall satisfaction"
)

Write-Host "STUDYTRACK USABILITY EVALUATION" -ForegroundColor Cyan

do {
    $count = Read-Host "Number of actual participants"
} until ($count -match '^[1-9][0-9]*$')

$count = [int]$count

for ($i = 1; $i -le $count; $i++) {

    $participant = "P$i"

    Write-Host ""
    Write-Host "PARTICIPANT $participant" -ForegroundColor Cyan

    foreach ($task in $tasks) {

        do {
            $outcome = Read-Host "$task - S=Success, A=Assisted, F=Failed, N=Not attempted"
        } until ($outcome -match '^[SAFN]$')

        $results += [PSCustomObject]@{
            Participant = $participant
            Task = $task
            Outcome = $outcome.ToUpper()
        }
    }

    $scores = @()

    foreach ($question in $questions) {
        $scores += Read-Rating $question
    }

    $feedback = Read-Host "Participant feedback"
    $improvement = Read-Host "Suggested improvement"

    $ratings += [PSCustomObject]@{
        Participant = $participant
        Navigation = $scores[0]
        TaskCreation = $scores[1]
        StatusClarity = $scores[2]
        RejectionClarity = $scores[3]
        Satisfaction = $scores[4]
        Feedback = $feedback
        Improvement = $improvement
    }
}

$attempted = @($results | Where-Object {
    $_.Outcome -ne "N"
}).Count

$successful = @($results | Where-Object {
    $_.Outcome -eq "S"
}).Count

$assisted = @($results | Where-Object {
    $_.Outcome -eq "A"
}).Count

$failed = @($results | Where-Object {
    $_.Outcome -eq "F"
}).Count

$rate = 0

if ($attempted -gt 0) {
    $rate = [math]::Round(
        100 * $successful / $attempted, 2
    )
}

$average = [math]::Round(
    ($ratings | Measure-Object Satisfaction -Average).Average,
    2
)

$root = Split-Path $PSScriptRoot -Parent
$docs = Join-Path $root "docs"

$results | Export-Csv `
    "$docs\LAB3_USABILITY_TASKS.csv" `
    -NoTypeInformation -Encoding UTF8

$ratings | Export-Csv `
    "$docs\LAB3_USABILITY_FEEDBACK.csv" `
    -NoTypeInformation -Encoding UTF8

$report = @(
    "# StudyTrack - Usability Evaluation Results"
    ""
    "- Date: $(Get-Date -Format yyyy-MM-dd)"
    "- Participants: $count"
    "- Attempted tasks: $attempted"
    "- Unassisted successes: $successful"
    "- Assisted completions: $assisted"
    "- Failed tasks: $failed"
    "- Unassisted success rate: $rate%"
    "- Average satisfaction: $average/5"
    ""
    "## Task observations"
    ""
    "| Participant | Task | Outcome |"
    "|---|---|---|"
)

foreach ($r in $results) {
    $report += "| $($r.Participant) | $($r.Task) | $($r.Outcome) |"
}

$report += @(
    ""
    "S = Success, A = Assisted, F = Failed, N = Not attempted."
    ""
    "## Participant feedback"
    ""
)

foreach ($r in $ratings) {
    $report += "### $($r.Participant)"
    $report += ""
    $report += "- Navigation: $($r.Navigation)/5"
    $report += "- Task creation: $($r.TaskCreation)/5"
    $report += "- Status clarity: $($r.StatusClarity)/5"
    $report += "- Rejection clarity: $($r.RejectionClarity)/5"
    $report += "- Satisfaction: $($r.Satisfaction)/5"
    $report += "- Feedback: $($r.Feedback)"
    $report += "- Suggested improvement: $($r.Improvement)"
    $report += ""
}

$report += "## Follow-up improvements"
$report += ""
$report += "Review actual observations and document implemented improvements."

$encoding = New-Object System.Text.UTF8Encoding($false)

[System.IO.File]::WriteAllLines(
    "$docs\LAB3_USABILITY_RESULTS.md",
    [string[]]$report,
    $encoding
)

Write-Host ""
Write-Host "USABILITY RESULTS GENERATED" -ForegroundColor Green
Write-Host "PARTICIPANTS: $count"
Write-Host "UNASSISTED SUCCESS RATE: $rate%"
Write-Host "AVERAGE SATISFACTION: $average/5"