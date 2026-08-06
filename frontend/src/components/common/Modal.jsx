import React from 'react';

const Modal = ({ title, icon, onClose, children, customClass = '' }) => {
  return (
    <div className="modal-backdrop">
      <div className={`modal-content-box ${customClass}`}>
        <div className="modal-header">
          <h2>
            {icon && <i className={`${icon}`} style={{ marginRight: '8px' }}></i>}
            {title}
          </h2>
          <button className="modal-close-btn" onClick={onClose} type="button">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
