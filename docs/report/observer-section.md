# Observer Pattern — Hold Notifications

Section author: Elion Elezaj · SWEN-383 Part 2

## The problem

When a copy goes on hold for a student, that student must be told that the copy is ready to pick up. A hold is not assigned in one place but in four: when a copy is returned at the desk (CirculationController.returnCopy), when an expired hold is passed to the next student (ReminderScheduler.checkExpiredHolds), when a student reserves a book and a copy is already on the shelf (StudentController.reserveBook), and when a student cancels a reservation that was holding a copy (StudentController.cancelReservation).

Without a pattern, each of these four places would have to find the student, build the message and call the notification sender itself. The same code would be written four times, three classes would need a reference to the sender only for this purpose, and every change to the message, or every new reaction to a hold (an SMS, a log for the librarian), would mean editing all four places. A fifth place that assigns holds could easily forget to notify the student at all.

## The pattern

Observer separates "a hold happened" from "react to the hold". The roles in our design are:

| Role | Class | Responsibility |
|---|---|---|
| Subject | Book | keeps a list of observers; subscribe(observer) adds one, notify(reservation) tells all of them |
| Observer | HoldObserver | the contract: every observer has notify(reservation) |
| Concrete Observer | HoldNotifier | tells the student, through the NotificationSender, that their copy is ready |
| Triggers | CirculationController, ReminderScheduler, StudentController | assign the hold, then call book.notify(reservation) |

Book is the Subject because holds are about a book's waiting line: the reservation is in the book's list, and every client that assigns a hold already has the book. Subscriptions are set up once, when a book is added to the catalog (Catalog.addBook calls book.subscribe(holdNotifier)), and not again on every return or daily run.

```js
// Book (Subject)
subscribe(observer) {
    this.observers.push(observer);
}

notify(reservation) {
    for (const observer of this.observers) {
        observer.notify(reservation);
    }
}

// HoldNotifier (Concrete Observer)
export class HoldNotifier extends HoldObserver {
    constructor(sender) {
        super();
        this.sender = sender;
    }

    notify(reservation) {
        const student = reservation.getStudent();
        const title = reservation.getBook().getTitle();
        const holdDueDate = reservation.getHoldDueDate();
        const message = `Your reserved copy of "${title}" is ready. Please pick it up by ${holdDueDate.toDateString()}.`;
        this.sender.sendTo(student.getEmail(), message);
    }
}
```

Every trigger follows the same order: book.nextReservation() returns the first reservation that is still waiting, reservation.hold(holdDueDate, copy) assigns the copy and returns true, and only then book.notify(reservation) is called. A refused hold (hold returns false) does not notify anyone, so a student is never told about a hold that did not happen.

## Observer and Adapter together

The two patterns split one job. Observer decides when a student is told and who is told; Adapter decides how the message is delivered. HoldNotifier is the link: it is an observer of Book on one side and a client of the NotificationSender Target on the other. The full chain is Book.notify → HoldNotifier.notify → NotificationSender.sendTo → EmailAdapter → EmailService.

## What improved

- **One place for the reaction.** The notification code exists once, in HoldNotifier. The four triggers contain a single line, book.notify(reservation).
- **Open/Closed.** A new reaction to a hold is a new class that extends HoldObserver and is subscribed to the books. Book and the four triggers do not change.
- **Single Responsibility and High Cohesion.** Controllers handle lending, returns and reservations; HoldNotifier only handles telling the student; Book only announces the event.
- **Low Coupling and Dependency Inversion.** Book depends only on the HoldObserver contract, not on email. The controllers no longer need a notification sender for holds.
- **GRASP Polymorphism.** Book calls notify() on every observer without knowing its concrete class; each observer decides what notify() does.

## Costs and limits

The pattern adds two classes and one extra call, and today there is only one concrete observer, so part of the benefit is protection against future change. Notification is synchronous: if an observer throws an error, the observers after it in the list are not called. Subject and Observer both use the method name notify, as agreed with the team's existing code; textbooks usually call the observer's method update to avoid confusion. Observer also does not detect events by itself: holds that expire with time still need the daily ReminderScheduler, which then triggers the same notify().

## Validation

Book, Reservation, HoldObserver, HoldNotifier and StudentController were run locally with the team's real Copy, Student, LibrarySettings, CirculationController, EmailAdapter and EmailService classes. A return with a student waiting produced one email to that student with the book title and pick-up date; reserving a book with a free copy put it on hold and emailed the student; cancelling a held reservation passed the copy to the next student in line and emailed them; a second reservation of the same book by the same student and a reservation of a withdrawn book were refused. Catalog.search was tested with a stand-in because Catalog was not yet merged into this branch, and main.js does not yet create the HoldNotifier, so the full application wiring still has to be checked once main.js and the renderer exist.

AI assistance disclosure: AI tools assisted implementation, documentation and local test execution. This draft still requires Elion's review and confirmation against the course's permitted AI-use policy before submission.
