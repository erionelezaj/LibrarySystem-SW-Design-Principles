# Observer Pattern — Hold Notifications

## The problem

When a copy goes on hold, the student has to be told it is ready. But holds are given out in four places: returnCopy, checkExpiredHolds, reserveBook and cancelReservation. Without a pattern, each one would find the student, write the message and send it itself. That is the same code four times, every change to the message means fixing all four, and a new fifth place could easily forget to tell the student.

## The pattern

With Observer, the code that gives out the hold only says "a hold happened", and another class decides what to do.

| Role | Class | What it does |
|---|---|---|
| Subject | Book | keeps a list of observers; subscribe(observer) adds one, notify(reservation) tells all of them |
| Observer | HoldObserver | the contract: every observer has notify(reservation) |
| Concrete Observer | HoldNotifier | tells the student, through the NotificationSender, that their copy is ready |
| Triggers | CirculationController, ReminderScheduler, StudentController | give out the hold, then call book.notify(reservation) |

Book is the Subject because a hold is about a book's waiting line, and every trigger already has the book. Catalog.addBook subscribes the HoldNotifier once per book.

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
notify(reservation) {
    const student = reservation.getStudent();
    const title = reservation.getBook().getTitle();
    const holdDueDate = reservation.getHoldDueDate();
    const message = `Your reserved copy of "${title}" is ready. Please pick it up by ${holdDueDate.toDateString()}.`;
    this.sender.sendTo(student.getEmail(), message);
}
```

A trigger only calls book.notify(reservation) after reservation.hold() returns true, so nobody is told about a hold that did not happen.

## Observer and Adapter together

Observer decides when and who to tell; Adapter decides how the message is sent. HoldNotifier sits in the middle: it watches Book and sends through NotificationSender. The chain is Book.notify → HoldNotifier.notify → NotificationSender.sendTo → EmailAdapter → EmailService.

## What improved

- The notification code is written once, in HoldNotifier. Each trigger only calls book.notify(reservation).
- A new reaction to a hold is just a new class that extends HoldObserver and gets subscribed. Book and the triggers stay the same (Open/Closed).
- Book only knows the HoldObserver contract, not email, so the controllers do not need a sender just for holds (low coupling).

## Costs and limits

It adds two classes, and we only have one observer so far, so part of the benefit is for later. Observers run one after another, so if one throws an error, the rest are skipped. Both methods are called notify because the team's code already used that name; textbooks call the observer's method update. And Observer cannot notice time passing, so expired holds still need the daily ReminderScheduler.
