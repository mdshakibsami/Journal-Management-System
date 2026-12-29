import { FaFileUpload, FaPlus, FaTrash, FaUser } from "react-icons/fa";

export default function ArticleFormFields({
  formData,
  errors,
  authors,
  handleInputChange,
  handleFileChange,
  handleAuthorChange,
  handleCorrespondingChange,
  addAuthor,
  removeAuthor,
  isEdit = false,
}) {
  return (
    <>
          {/* Title */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-ink mb-2">
              Article Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-navy/20 focus:border-transparent ${
                errors.title ? "border-burgundy" : "border-line"
              }`}
              placeholder="Enter article title"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-burgundy">{errors.title}</p>
            )}
          </div>

          {/* Abstract */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-ink mb-2">
              Abstract *
            </label>
            <textarea
              name="abstract"
              value={formData.abstract}
              onChange={handleInputChange}
              rows="6"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-navy/20 focus:border-transparent ${
                errors.abstract ? "border-burgundy" : "border-line"
              }`}
              placeholder="Enter article abstract (minimum 50 characters)"
            />
            {errors.abstract && (
              <p className="mt-1 text-sm text-burgundy">{errors.abstract}</p>
            )}
          </div>

          {/* Keywords */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-ink mb-2">
              Keywords *
            </label>
            <input
              type="text"
              name="keywords"
              value={formData.keywords}
              onChange={handleInputChange}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-navy/20 focus:border-transparent ${
                errors.keywords ? "border-burgundy" : "border-line"
              }`}
              placeholder="Enter keywords separated by commas (minimum 3)"
            />
            {errors.keywords && (
              <p className="mt-1 text-sm text-burgundy">{errors.keywords}</p>
            )}
          </div>

          {/* Manuscript File */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-ink mb-2">
              {isEdit
                ? "Manuscript PDF (Optional - leave empty to keep current)"
                : "Manuscript PDF *"}
            </label>
            <div className="flex items-center gap-3">
              <label className="flex-1 cursor-pointer">
                <div
                  className={`flex items-center gap-2 px-4 py-2 border-2 border-dashed rounded-lg hover:bg-paper transition ${
                    errors.manuscriptFile ? "border-burgundy" : "border-line"
                  }`}
                >
                  <FaFileUpload className="text-muted/70" />
                  <span className="text-sm text-muted">
                    {formData.manuscriptFile
                      ? formData.manuscriptFile.name
                      : isEdit
                        ? "Choose PDF file (max 10MB) - optional"
                        : "Choose PDF file (max 10MB)"}
                  </span>
                </div>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
            {errors.manuscriptFile && (
              <p className="mt-1 text-sm text-burgundy">{errors.manuscriptFile}</p>
            )}
          </div>

          {/* Authors Section */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-medium text-ink">
                Authors *
              </label>
              <button
                type="button"
                onClick={addAuthor}
                className="flex items-center gap-2 px-3 py-1 bg-navy text-white text-sm rounded-lg hover:bg-navy-hover transition"
              >
                <FaPlus /> Add Author
              </button>
            </div>

            {errors.authors && (
              <p className="mb-2 text-sm text-burgundy">{errors.authors}</p>
            )}
            {errors.correspondingAuthor && (
              <p className="mb-2 text-sm text-burgundy">{errors.correspondingAuthor}</p>
            )}

            <div className="space-y-4">
              {authors.map((author, index) => (
                <div
                  key={index}
                  className="p-4 border border-hairline rounded-lg bg-paper"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="font-medium text-ink flex items-center gap-2">
                      <FaUser className="text-muted/70" />
                      Author {index + 1}
                    </h4>
                    {authors.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeAuthor(index)}
                        className="text-burgundy hover:text-burgundy transition"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Name */}
                    <div>
                      <input
                        type="text"
                        value={author.name}
                        onChange={(e) =>
                          handleAuthorChange(index, "name", e.target.value)
                        }
                        placeholder="Full Name *"
                        className={`w-full px-3 py-2 border rounded-lg text-sm ${
                          errors.authorFields?.[index]?.name
                            ? "border-burgundy"
                            : "border-line"
                        }`}
                      />
                      {errors.authorFields?.[index]?.name && (
                        <p className="mt-1 text-xs text-burgundy">
                          {errors.authorFields[index].name}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <input
                        type="email"
                        value={author.email}
                        onChange={(e) =>
                          handleAuthorChange(index, "email", e.target.value)
                        }
                        placeholder="Email"
                        className={`w-full px-3 py-2 border rounded-lg text-sm ${
                          errors.authorFields?.[index]?.email
                            ? "border-burgundy"
                            : "border-line"
                        }`}
                      />
                      {errors.authorFields?.[index]?.email && (
                        <p className="mt-1 text-xs text-burgundy">
                          {errors.authorFields[index].email}
                        </p>
                      )}
                    </div>

                    {/* Affiliation */}
                    <div>
                      <input
                        type="text"
                        value={author.affiliation}
                        onChange={(e) =>
                          handleAuthorChange(index, "affiliation", e.target.value)
                        }
                        placeholder="Affiliation"
                        className="w-full px-3 py-2 border border-line rounded-lg text-sm"
                      />
                    </div>

                    {/* ORCID */}
                    <div>
                      <input
                        type="text"
                        value={author.ORCID}
                        onChange={(e) =>
                          handleAuthorChange(index, "ORCID", e.target.value)
                        }
                        placeholder="ORCID (0000-0000-0000-0000)"
                        className={`w-full px-3 py-2 border rounded-lg text-sm ${
                          errors.authorFields?.[index]?.ORCID
                            ? "border-burgundy"
                            : "border-line"
                        }`}
                      />
                      {errors.authorFields?.[index]?.ORCID && (
                        <p className="mt-1 text-xs text-burgundy">
                          {errors.authorFields[index].ORCID}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Corresponding Author Radio */}
                  <div className="mt-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="correspondingAuthor"
                        checked={author.isCorresponding}
                        onChange={() => handleCorrespondingChange(index)}
                        className="w-4 h-4 text-navy focus:ring-navy/20"
                      />
                      <span className="text-sm text-ink">
                        Set as Corresponding Author
                      </span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
    </>
  );
}
