export class CollectionController {
    constructor(catalog, settings) {
        this.catalog = catalog;
        this.settings = settings;
    }

    addBook(title, isbn, author) {
        return this.catalog.addBook(title, isbn, author);
    }

    editBook(isbn, title, author) {
        const book = this.catalog.findBook(isbn);

        if (!book) {
            return false;
        }

        book.edit(title, author);
        return true;
    }

    removeBook(isbn) {
        const book = this.catalog.findBook(isbn);

        if (!book) {
            return false;
        }

        if (!book.canBeWithdrawn()) {
            return false;
        }

        book.withdraw();
        return true;
    }

    addCopy(isbn, barcode) {
        const book = this.catalog.findBook(isbn);

        if (!book) {
            return null;
        }

        if (this.catalog.findCopy(barcode)) {
            return null;
        }

        return book.addCopy(barcode);
    }

    markDamagedCopy(barcode) {
        const copy = this.catalog.findCopy(barcode);

        if (!copy) {
            return false;
        }

        return copy.markDamaged();
    }

    viewCopies(isbn) {
        const book = this.catalog.findBook(isbn);

        if (!book) {
            return null;
        }

        return book.getCopies();
    }

    changeSettings(loanPeriod, holdPeriod, fineRate) {
        this.settings.update(loanPeriod, holdPeriod, fineRate);
    }
}
