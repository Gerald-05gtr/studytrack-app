const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";

const { initializeApp, deleteApp } =
    require("firebase-admin/app");

const { getFirestore, Timestamp, FieldValue } =
    require("firebase-admin/firestore");

const app = initializeApp({
    projectId: "demo-studytrack-lab3"
});

const db = getFirestore();
const runId = crypto.randomUUID();
const results = [];

const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

function owner(name) {
    return `integration-${runId}-${name}`;
}

async function createTask(uid, title) {
    const ref = db.collection("tasks").doc();

    await ref.set({
        ownerId: uid,
        title,
        description: "Automated integration test",
        categoryId: "assignment",
        categoryName: "Assignment",
        deadline: Timestamp.fromMillis(
            Date.now() + 86400000 * 7
        ),
        priority: 2,
        completed: false,
        status: "pending",
        rejectReason: "",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
    });

    return ref;
}

async function decision(ref) {
    for (let i = 0; i < 120; i++) {
        const snap = await ref.get();
        const data = snap.data();

        if (data &&
            ["confirmed", "rejected"].includes(data.status)) {
            return data;
        }

        await sleep(500);
    }

    throw new Error(
        "Timed out waiting for Cloud Function: " + ref.id
    );
}

async function test(name, fn) {
    try {
        await fn();
        results.push({ name, result: "PASS", detail: "" });
        console.log("PASS:", name);
    } catch (error) {
        results.push({
            name,
            result: "FAIL",
            detail: error.message
        });

        console.error("FAIL:", name, error.message);
    }
}

async function run() {

    await test("Valid task is confirmed", async () => {
        const ref = await createTask(
            owner("valid"), "Valid assignment"
        );

        const data = await decision(ref);

        assert.equal(data.status, "confirmed");
        assert.equal(data.rejectReason, "");
    });

    await test("Duplicate task is rejected", async () => {
        const uid = owner("duplicate");

        const first = await createTask(uid, "Database Report");
        assert.equal((await decision(first)).status, "confirmed");

        const second = await createTask(uid, "Database Report");
        const data = await decision(second);

        assert.equal(data.status, "rejected");
        assert.match(data.rejectReason, /title|duplicate/i);
    });

    await test("Duplicate matching ignores case and spaces", async () => {
        const uid = owner("normalize");

        const first = await createTask(uid, "Android Report");
        assert.equal((await decision(first)).status, "confirmed");

        const second = await createTask(uid, " android REPORT ");
        assert.equal((await decision(second)).status, "rejected");
    });

    await test("Different owners can use identical titles", async () => {
        const first = await createTask(
            owner("student-a"), "Shared Assignment"
        );

        const second = await createTask(
            owner("student-b"), "Shared Assignment"
        );

        assert.equal((await decision(first)).status, "confirmed");
        assert.equal((await decision(second)).status, "confirmed");
    });

    await test("Daily limit accepts 10 and rejects task 11", async () => {
        const uid = owner("daily");

        const refs = await Promise.all(
            Array.from({ length: 11 }, (_, i) =>
                createTask(uid, "Daily task " + (i + 1))
            )
        );

        const records = await Promise.all(
            refs.map(decision)
        );

        const confirmed = records.filter(
            d => d.status === "confirmed"
        );

        const rejected = records.filter(
            d => d.status === "rejected"
        );

        assert.equal(confirmed.length, 10);
        assert.equal(rejected.length, 1);
        assert.match(rejected[0].rejectReason, /limit/i);

        console.log("Observed: 10 confirmed, 1 rejected");
    });

    await test("Concurrent duplicate submissions", async () => {
        const uid = owner("concurrency");

        const refs = await Promise.all(
            Array.from({ length: 5 }, () =>
                createTask(uid, "Concurrent Assignment")
            )
        );

        const records = await Promise.all(
            refs.map(decision)
        );

        assert.equal(records.filter(
            d => d.status === "confirmed"
        ).length, 1);

        assert.equal(records.filter(
            d => d.status === "rejected"
        ).length, 4);

        console.log("Observed: 1 confirmed, 4 rejected");
    });

    await test("Rejected task is revalidated after editing", async () => {
        const uid = owner("edit");

        const first = await createTask(uid, "Cloud Report");
        assert.equal((await decision(first)).status, "confirmed");

        const second = await createTask(uid, "Cloud Report");
        assert.equal((await decision(second)).status, "rejected");

        await second.update({
            title: "Cloud Presentation",
            status: "pending",
            rejectReason: "",
            updatedAt: FieldValue.serverTimestamp()
        });

        const data = await decision(second);

        assert.equal(data.status, "confirmed");
        assert.equal(data.rejectReason, "");
    });

    const passed = results.filter(
        r => r.result === "PASS"
    ).length;

    const failed = results.length - passed;

    const report = [
        "# Lab 3 - R4 Business Logic Integration Results",
        "",
        "- Execution: " + new Date().toISOString(),
        "- Environment: Firebase Local Emulator Suite",
        "- Test run ID: " + runId,
        "- Results: " + passed + "/" + results.length + " passed",
        "- Failures: " + failed,
        "",
        "| Scenario | Result | Details |",
        "|---|---|---|",
        ...results.map(r =>
            `| ${r.name} | ${r.result} | ${r.detail.replace(/\|/g, "/").replace(/\r?\n/g, " ")} |`
        ),
        "",
        "These results were generated by actual emulator execution.",
        "Tests use Admin SDK writes to isolate server-side behavior.",
        "Client authorization is covered separately by R5."
    ].join("\n");

    fs.writeFileSync(
        path.join(__dirname, "../docs/LAB3_INTEGRATION_RESULTS.md"),
        report,
        "utf8"
    );

    console.log("");
    console.log(`R4 SUMMARY: ${passed}/${results.length} PASS`);
    console.log(`FAILURES: ${failed}`);
    console.log("Integration report saved.");

    if (failed > 0) process.exitCode = 1;
}

run()
    .catch(error => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => deleteApp(app));