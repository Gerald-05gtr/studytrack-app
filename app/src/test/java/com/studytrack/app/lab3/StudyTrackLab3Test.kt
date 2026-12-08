package com.studytrack.app.lab3

import com.studytrack.app.lab2.CloudTask
import com.studytrack.app.lab2.TaskInput
import com.studytrack.app.lab2.TaskValidator
import com.studytrack.app.lab2.TaskListLogic
import org.junit.Assert.*
import org.junit.Test

class StudyTrackLab3Test {

    private val categories =
        setOf("assignment", "exam", "group_project")

    private val validInput = TaskInput(
        title = "Cloud Computing Report",
        description = "Prepare final report",
        categoryId = "assignment",
        categoryName = "Assignment",
        deadlineMillis = 1797336000000L,
        priority = 2
    )

    private fun validate(input: TaskInput) =
        TaskValidator.validate(input, categories)

    private val tasks = listOf(
        CloudTask(
            id = "1",
            title = "Cloud Computing",
            description = "Prepare report",
            completed = false
        ),
        CloudTask(
            id = "2",
            title = "Database Assignment",
            description = "SQL queries",
            completed = true
        ),
        CloudTask(
            id = "3",
            title = "Mobile Development",
            description = "Android project",
            completed = false
        )
    )

    @Test
    fun validTaskAccepted() {
        assertTrue(validate(validInput).isEmpty())
    }

    @Test
    fun emptyTitleRejected() {
        assertTrue(validate(
            validInput.copy(title = "")
        ).containsKey("title"))
    }

    @Test
    fun whitespaceTitleRejected() {
        assertTrue(validate(
            validInput.copy(title = "   ")
        ).containsKey("title"))
    }

    @Test
    fun twoCharacterTitleRejected() {
        assertTrue(validate(
            validInput.copy(title = "AB")
        ).containsKey("title"))
    }

    @Test
    fun minimumTitleLengthAccepted() {
        assertTrue(validate(
            validInput.copy(title = "ABC")
        ).isEmpty())
    }

    @Test
    fun maximumTitleLengthAccepted() {
        assertTrue(validate(
            validInput.copy(title = "A".repeat(100))
        ).isEmpty())
    }

    @Test
    fun oversizedTitleRejected() {
        assertTrue(validate(
            validInput.copy(title = "A".repeat(101))
        ).containsKey("title"))
    }

    @Test
    fun maximumDescriptionAccepted() {
        assertTrue(validate(
            validInput.copy(description = "A".repeat(200))
        ).isEmpty())
    }

    @Test
    fun oversizedDescriptionRejected() {
        assertTrue(validate(
            validInput.copy(description = "A".repeat(201))
        ).containsKey("description"))
    }

    @Test
    fun invalidCategoryRejected() {
        assertTrue(validate(
            validInput.copy(categoryId = "unknown")
        ).containsKey("category"))
    }

    @Test
    fun missingDeadlineRejected() {
        assertTrue(validate(
            validInput.copy(deadlineMillis = 0L)
        ).containsKey("deadline"))
    }

    @Test
    fun priorityBelowRangeRejected() {
        assertTrue(validate(
            validInput.copy(priority = 0)
        ).containsKey("priority"))
    }

    @Test
    fun priorityAboveRangeRejected() {
        assertTrue(validate(
            validInput.copy(priority = 4)
        ).containsKey("priority"))
    }

    @Test
    fun highPriorityShortDescriptionRejected() {
        assertTrue(validate(
            validInput.copy(
                priority = 3,
                description = "Short"
            )
        ).containsKey("description"))
    }

    @Test
    fun highPriorityValidDescriptionAccepted() {
        assertTrue(validate(
            validInput.copy(
                priority = 3,
                description = "Important assignment"
            )
        ).isEmpty())
    }

    @Test
    fun searchTitleIgnoresCase() {
        val result =
            TaskListLogic.search(tasks, "CLOUD")

        assertEquals(1, result.size)
        assertEquals("1", result.first().id)
    }

    @Test
    fun searchDescriptionReturnsMatchingTask() {
        val result =
            TaskListLogic.search(tasks, "SQL")

        assertEquals(1, result.size)
        assertEquals("2", result.first().id)
    }

    @Test
    fun emptySearchReturnsAllTasks() {
        assertEquals(
            3,
            TaskListLogic.search(tasks, "").size
        )
    }

    @Test
    fun unmatchedSearchReturnsEmptyList() {
        assertTrue(
            TaskListLogic.search(
                tasks, "Nonexistent"
            ).isEmpty()
        )
    }

    @Test
    fun taskStatisticsAreCorrect() {
        assertEquals(
            1, TaskListLogic.completedCount(tasks)
        )

        assertEquals(
            2, TaskListLogic.pendingCount(tasks)
        )
    }
}