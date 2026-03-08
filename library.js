const state = {
            books: [],
            members: [],
            transactions: [],
            borrowedBooks: []
        };

        let currentBookForReturn = null;
        document.getElementById('bookForm').addEventListener('submit', addBook);
        document.getElementById('memberForm').addEventListener('submit', addMember);
        document.getElementById('checkoutForm').addEventListener('submit', confirmCheckout);
        document.getElementById('returnForm').addEventListener('submit', confirmReturn);
        function addBook(e) {
            e.preventDefault();
            
            const book = {
                id: Date.now(),
                title: document.getElementById('bookTitle').value,
                author: document.getElementById('bookAuthor').value,
                isbn: document.getElementById('bookISBN').value,
                copies: parseInt(document.getElementById('bookCopies').value),
                available: parseInt(document.getElementById('bookCopies').value),
                status: 'available'
            };

            state.books.push(book);
            updateUI();
            document.getElementById('bookForm').reset();
            showNotification('Book added successfully!');
        }

        function addMember(e) {
            e.preventDefault();

            const member = {
                id: Date.now(),
                name: document.getElementById('memberName').value,
                studentID: document.getElementById('memberID').value,
                email: document.getElementById('memberEmail').value,
                phone: document.getElementById('memberPhone').value,
                joinDate: new Date().toLocaleDateString()
            };

            state.members.push(member);
            updateUI();
            document.getElementById('memberForm').reset();
            showNotification('Member added successfully!');
        }
        function checkoutBook(bookId) {
            if (state.members.length === 0) {
                alert('Please add members first!');
                return;
            }

            const book = state.books.find(b => b.id === bookId);
            if (book.available === 0) {
                alert('No copies available!');
                return;
            }

            populateMemberSelect();
            document.getElementById('checkoutForm').dataset.bookId = bookId;
            openModal('checkoutModal');
        }

        function populateMemberSelect() {
            const select = document.getElementById('checkoutMember');
            select.innerHTML = '<option value="">Choose a member...</option>';
            state.members.forEach(member => {
                const option = document.createElement('option');
                option.value = member.id;
                option.textContent = `${member.name} (${member.studentID})`;
                select.appendChild(option);
            });
        }

        function confirmCheckout(e) {
            e.preventDefault();
            
            const bookId = parseInt(document.getElementById('checkoutForm').dataset.bookId);
            const memberId = parseInt(document.getElementById('checkoutMember').value);
            const days = parseInt(document.getElementById('checkoutDays').value);

            const book = state.books.find(b => b.id === bookId);
            const member = state.members.find(m => m.id === memberId);

            if (book && member && book.available > 0) {
                book.available--;
                if (book.available === 0) {
                    book.status = 'borrowed';
                }

                const dueDate = new Date();
                dueDate.setDate(dueDate.getDate() + days);

                state.borrowedBooks.push({
                    id: Date.now(),
                    bookId,
                    memberId,
                    checkoutDate: new Date().toLocaleDateString(),
                    dueDate: dueDate.toLocaleDateString(),
                    status: 'borrowed'
                });

                state.transactions.push({
                    type: 'checkout',
                    bookTitle: book.title,
                    memberName: member.name,
                    date: new Date().toLocaleDateString(),
                    time: new Date().toLocaleTimeString()
                });

                updateUI();
                closeModal('checkoutModal');
                showNotification(`Book checked out to ${member.name}`);
            }
        }

        function returnBook(borrowId) {
            const borrow = state.borrowedBooks.find(b => b.id === borrowId);
            const book = state.books.find(b => b.id === borrow.bookId);
            const member = state.members.find(m => m.id === borrow.memberId);

            currentBookForReturn = borrowId;
            document.getElementById('returnBookTitle').textContent = book.title;
            document.getElementById('returnInfo').textContent = `Member: ${member.name} | Due: ${borrow.dueDate}`;
            
            openModal('returnModal');
        }

        function confirmReturn(e) {
            e.preventDefault();

            const borrow = state.borrowedBooks.find(b => b.id === currentBookForReturn);
            const book = state.books.find(b => b.id === borrow.bookId);
            const member = state.members.find(m => m.id === borrow.memberId);

            book.available++;
            if (book.available > 0) {
                book.status = 'available';
            }

            borrow.status = 'returned';

            state.transactions.push({
                type: 'return',
                bookTitle: book.title,
                memberName: member.name,
                date: new Date().toLocaleDateString(),
                time: new Date().toLocaleTimeString()
            });

            updateUI();
            closeModal('returnModal');
            showNotification(`Book returned from ${member.name}`);
        }

        function deleteBook(bookId) {
            if (confirm('Are you sure you want to delete this book?')) {
                state.books = state.books.filter(b => b.id !== bookId);
                updateUI();
                showNotification('Book deleted successfully');
            }
        }

        function deleteMember(memberId) {
            if (confirm('Are you sure you want to delete this member?')) {
                state.members = state.members.filter(m => m.id !== memberId);
                updateUI();
                showNotification('Member deleted successfully');
            }
        }

        function openModal(modalId) {
            document.getElementById(modalId).classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        function closeModal(modalId) {
            document.getElementById(modalId).classList.remove('active');
            document.body.style.overflow = 'auto';
        }

        function showNotification(message) {
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: linear-gradient(135deg, var(--accent) 0%, #ff6b7a 100%);
                color: white;
                padding: 16px 24px;
                border-radius: 8px;
                box-shadow: 0 8px 20px rgba(233, 69, 96, 0.3);
                z-index: 2000;
                animation: slideInLeft 0.3s ease-out;
            `;
            notification.textContent = message;
            document.body.appendChild(notification);

            setTimeout(() => {
                notification.remove();
            }, 3000);
        }

        function updateUI() {
            updateStats();
            renderBooks();
            renderMembers();
            renderTransactions();
        }

        function updateStats() {
            document.getElementById('totalBooks').textContent = state.books.length;
            document.getElementById('availableBooks').textContent = state.books.reduce((sum, b) => sum + b.available, 0);
            document.getElementById('totalMembers').textContent = state.members.length;
        }

        function renderBooks() {
            const list = document.getElementById('booksList');

            if (state.books.length === 0) {
                list.innerHTML = '<div class="empty-state"><p>No books added yet. Add your first book to get started!</p></div>';
                return;
            }

            list.innerHTML = state.books.map(book => `
                <div class="book-item">
                    <div class="book-info">
                        <h3>${book.title}</h3>
                        <p>By ${book.author}</p>
                        <p>ISBN: ${book.isbn}</p>
                        <p>Copies: ${book.available}/${book.copies}</p>
                    </div>
                    <div class="book-actions">
                        <span class="status ${book.status}">${book.status.toUpperCase()}</span>
                        <button class="btn-primary btn-small" onclick="checkoutBook(${book.id})" ${book.available === 0 ? 'disabled' : ''}>Checkout</button>
                        <button class="btn-danger btn-small" onclick="deleteBook(${book.id})">Delete</button>
                    </div>
                </div>
            `).join('');
        }

        function renderMembers() {
            const list = document.getElementById('membersList');

            if (state.members.length === 0) {
                list.innerHTML = '<div class="empty-state"><p>No members registered yet. Add your first member to get started!</p></div>';
                return;
            }

            list.innerHTML = state.members.map(member => `
                <div class="member-item">
                    <div class="member-info">
                        <h3>${member.name}</h3>
                        <p>${member.studentID}</p>
                        <p>${member.email} | ${member.phone}</p>
                        <p style="font-size: 0.85em; margin-top: 5px;">Joined: ${member.joinDate}</p>
                    </div>
                    <button class="btn-danger btn-small" onclick="deleteMember(${member.id})">Delete</button>
                </div>
            `).join('');
        }

        function renderTransactions() {
            const list = document.getElementById('transactionsList');

            const borrowedBooks = state.borrowedBooks.filter(b => b.status === 'borrowed').map(borrow => {
                const book = state.books.find(b => b.id === borrow.bookId);
                const member = state.members.find(m => m.id === borrow.memberId);
                
                return `
                    <div class="transaction-item">
                        <div class="transaction-detail">
                            <h4>"${book.title}" → ${member.name}</h4>
                            <p>Checked out: ${borrow.checkoutDate} | Due: ${borrow.dueDate}</p>
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <span class="transaction-type borrowed">BORROWED</span>
                            <button class="btn-success btn-small" onclick="returnBook(${borrow.id})">Return</button>
                        </div>
                    </div>
                `;
            });

            const transactions = state.transactions.slice(-5).reverse().map(t => `
                <div class="transaction-item">
                    <div class="transaction-detail">
                        <h4>"${t.bookTitle}" ↔ ${t.memberName}</h4>
                        <p>${t.date} at ${t.time}</p>
                    </div>
                    <span class="transaction-type ${t.type}">${t.type.toUpperCase()}</span>
                </div>
            `);

            const allTransactions = [...borrowedBooks, ...transactions];

            if (allTransactions.length === 0) {
                list.innerHTML = '<div class="empty-state"><p>No transactions yet. Start managing book checkouts and returns!</p></div>';
            } else {
                list.innerHTML = allTransactions.join('');
            }
        }
        updateUI();
    