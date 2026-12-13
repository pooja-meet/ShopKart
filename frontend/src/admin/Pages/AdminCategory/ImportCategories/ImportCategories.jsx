
import { useState, useRef } from "react";
import toast from "react-hot-toast";
import API_URL from "../../../../services/api";
import "./ImportCategories.css";

export default function ImportCategories() {
    const fileInputRef = useRef(null);
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];

        setResult(null);

        if (!selectedFile) {
            setFile(null);
            return;
        }

        const allowedExtensions = [".xlsx", ".xls"];

        const isValid = allowedExtensions.some((extension) =>
            selectedFile.name.toLowerCase().endsWith(extension)
        );

        if (!isValid) {
            toast.error("Please select an Excel file (.xlsx or .xls)");
            e.target.value = "";
            setFile(null);
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            toast.error("File size must be less than 5 MB");
            e.target.value = "";
            setFile(null);
            return;
        }

        setFile(selectedFile);
    };

    const handleUpload = async () => {
        if (!file) {
            toast.error("Please select an Excel file");
            return;
        }

        try {
            setLoading(true);
            setResult(null);

            const formData = new FormData();
            formData.append("file", file);

            const response = await fetch(
                `${API_URL}/categories/import-excel`,
                {
                    method: "POST",
                    credentials: "include",
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Import failed");
            }

            setResult(data);
            setFile(null);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            toast.success(data.message);

        } catch (error) {
            console.error("Excel Import Error:", error);
            toast.error(error.message || "Something went wrong");

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="import-category-page">

            <div className="import-category-header">
                <div>
                    <h2>Import Categories</h2>
                    <p>
                        Upload an Excel file to import categories
                        and subcategories into ShopKart.
                    </p>
                </div>
            </div>

            <div className="import-category-card">

                <div className="import-icon">
                    <span>📊</span>
                </div>

                <h3>Upload Excel File</h3>

                <p className="import-description">
                    Select your Excel workbook containing
                    category information.
                </p>

                <label
                    htmlFor="categoryExcel"
                    className="excel-upload-area"
                >
                    <span className="upload-icon">📁</span>

                    <strong>
                        Click to select Excel file
                    </strong>

                    <span>
                        Supported formats: .xlsx, .xls
                    </span>

                    <span>
                        Maximum file size: 5 MB
                    </span>
                </label>

                <input
                    ref={fileInputRef}
                    type="file"
                    id="categoryExcel"
                    accept=".xlsx,.xls"
                    onChange={handleFileChange}
                    hidden
                    disabled={loading}
                />
                {file && (
                    <div className="selected-excel-file">
                        <span>📄</span>

                        <div className="selected-file-info">
                            <strong>{file.name}</strong>
                            <small>
                                {(file.size / 1024).toFixed(2)} KB
                            </small>
                        </div>

                        <button
                            type="button"
                            className="remove-file-btn"
                            onClick={() => {
                                setFile(null);
                                if (fileInputRef.current) {
                                    fileInputRef.current.value = "";
                                }
                            }}
                            disabled={loading}
                        >
                            ✕
                        </button>
                    </div>
                )}

                <button
                    type="button"
                    className="import-excel-btn"
                    onClick={handleUpload}
                    disabled={!file || loading}
                >
                    {loading ? "Importing..." : "Import Categories"}
                </button>

                {result && (
                    <div className="import-success-result">

                        <h3>Import Successful!</h3>

                        <div className="import-result-stats">

                            <div>
                                <strong>{result.totalImported}</strong>
                                <span>Total Categories</span>
                            </div>

                            <div>
                                <strong>{result.mainCategories}</strong>
                                <span>Main Categories</span>
                            </div>

                            <div>
                                <strong>{result.subcategories}</strong>
                                <span>Subcategories</span>
                            </div>

                        </div>
                    </div>
                )}

            </div>

            <div className="excel-format-info">
                <h3>Excel File Format</h3>

                <p>
                    Your Excel file must contain these three columns:
                </p>

                <table>
                    <thead>
                        <tr>
                            <th>name</th>
                            <th>parentCategory</th>
                            <th>order</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr>
                            <td>Electronics</td>
                            <td>Blank</td>
                            <td>1</td>
                        </tr>

                        <tr>
                            <td>Mobiles</td>
                            <td>Electronics</td>
                            <td>1</td>
                        </tr>

                        <tr>
                            <td>Fashion</td>
                            <td>Blank</td>
                            <td>2</td>
                        </tr>

                        <tr>
                            <td>Men</td>
                            <td>Fashion</td>
                            <td>1</td>
                        </tr>
                    </tbody>
                </table>

                <ul>
                    <li>Main category ka parentCategory blank rakho.</li>
                    <li>Subcategory mein parent category ka exact name likho.</li>
                    <li>Excel column names exactly same hone chahiye.</li>
                </ul>
            </div>

        </div>
    );
}
