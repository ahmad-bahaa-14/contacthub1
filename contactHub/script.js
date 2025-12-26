        // Global variables
        let contacts = JSON.parse(localStorage.getItem('contacts')) || [];
        let editingId = null;

        // DOM elements
        const contactList = document.getElementById('contact-list');
        const searchInput = document.getElementById('search-input');
        const addContactBtn = document.getElementById('add-contact-btn');
        const modal = document.getElementById('contact-modal');
        const modalTitle = document.getElementById('modal-title');
        const contactForm = document.getElementById('contact-form');
        const closeModal = document.getElementById('close-modal');

        // Initialize app
        document.addEventListener('DOMContentLoaded', () => {
            renderContacts();
            setupEventListeners();
        });

        // Setup event listeners
        function setupEventListeners() {
            addContactBtn.addEventListener('click', openAddModal);
            closeModal.addEventListener('click', closeModalHandler);
            contactForm.addEventListener('submit', handleFormSubmit);
            searchInput.addEventListener('input', handleSearch);
            window.addEventListener('click', (e) => {
                if (e.target === modal) closeModalHandler();
            });
        }

        // Render contacts
        function renderContacts(filteredContacts = contacts) {
            contactList.innerHTML = '';
            filteredContacts.forEach(contact => {
                const card = document.createElement('div');
                card.className = 'contact-card';
                card.innerHTML = `
                    <i class="fas fa-star favorite-star ${contact.favorite ? 'favorited' : ''}" data-id="${contact.id}"></i>
                    <h3>${contact.name}</h3>
                    <p><i class="fas fa-phone"></i> ${contact.phone}</p>
                    <p><i class="fas fa-envelope"></i> ${contact.email}</p>
                    <div class="actions">
                        <a href="tel:${contact.phone}" title="Call"><i class="fas fa-phone"></i></a>
                        <a href="mailto:${contact.email}" title="Email"><i class="fas fa-envelope"></i></a>
                        <button class="edit-btn" data-id="${contact.id}" title="Edit"><i class="fas fa-edit"></i></button>
                        <button class="delete-btn" data-id="${contact.id}" title="Delete"><i class="fas fa-trash"></i></button>
                    </div>
                `;
                contactList.appendChild(card);
            });

            // Add event listeners to dynamic elements
            document.querySelectorAll('.favorite-star').forEach(star => {
                star.addEventListener('click', toggleFavorite);
            });
            document.querySelectorAll('.edit-btn').forEach(btn => {
                btn.addEventListener('click', openEditModal);
            });
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', deleteContact);
            });
        }

        // Open add modal
        function openAddModal() {
            editingId = null;
            modalTitle.textContent = 'Add Contact';
            contactForm.reset();
            modal.style.display = 'block';
        }

        // Open edit modal
        function openEditModal(e) {
            const id = parseInt(e.currentTarget.dataset.id);
            const contact = contacts.find(c => c.id === id);
            if (contact) {
                editingId = id;
                modalTitle.textContent = 'Edit Contact';
                document.getElementById('name').value = contact.name;
                document.getElementById('phone').value = contact.phone;
                document.getElementById('email').value = contact.email;
                document.getElementById('favorite').checked = contact.favorite;
                modal.style.display = 'block';
            }
        }

        // Close modal
        function closeModalHandler() {
            modal.style.display = 'none';
            contactForm.reset();
            editingId = null;
        }

        // Handle form submit
        function handleFormSubmit(e) {
            e.preventDefault();
            const name = document.getElementById('name').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const email = document.getElementById('email').value.trim();
            const favorite = document.getElementById('favorite').checked;

            // Validation
            if (!name || !phone || !email) {
                Swal.fire('Error', 'All fields are required.', 'error');
                return;
            }
            if (!/^\d+$/.test(phone.replace(/\s/g, ''))) {
                Swal.fire('Error', 'Phone must contain only digits.', 'error');
                return;
            }
            if (!email.includes('@')) {
                Swal.fire('Error', 'Invalid email format.', 'error');
                return;
            }

            if (editingId) {
                // Update contact
                const index = contacts.findIndex(c => c.id === editingId);
                contacts[index] = { ...contacts[index], name, phone, email, favorite };
                Swal.fire('Success', 'Contact updated successfully!', 'success');
            } else {
                // Add new contact
                const newContact = {
                    id: Date.now(), // Simple unique ID
                    name,
                    phone,
                    email,
                    favorite
                };
                contacts.push(newContact);
                Swal.fire('Success', 'Contact added successfully!', 'success');
            }

            saveContacts();
            renderContacts();
            closeModalHandler();
        }

        // Toggle favorite
        function toggleFavorite(e) {
            const id = parseInt(e.currentTarget.dataset.id);
            const contact = contacts.find(c => c.id === id);
            if (contact) {
                contact.favorite = !contact.favorite;
                saveContacts();
                renderContacts();
            }
        }

        // Delete contact
        function deleteContact(e) {
            const id = parseInt(e.currentTarget.dataset.id);
            Swal.fire({
                title: 'Are you sure?',
                text: 'You won\'t be able to revert this!',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Yes, delete it!'
            }).then((result) => {
                if (result.isConfirmed) {
                    contacts = contacts.filter(c => c.id !== id);
                    saveContacts();
                    renderContacts();
                    Swal.fire('Deleted!', 'Contact has been deleted.', 'success');
                }
            });
        }

        // Handle search
        function handleSearch() {
            const query = searchInput.value.toLowerCase();
            const filtered = contacts.filter(contact =>
                contact.name.toLowerCase().includes(query) ||
                contact.phone.includes(query) ||
                contact.email.toLowerCase().includes(query)
            );
            renderContacts(filtered);
        }

        // Save to LocalStorage
        function saveContacts() {
            localStorage.setItem('contacts', JSON.stringify(contacts));
        }