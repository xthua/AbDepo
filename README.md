# AbDepo

A literature catalogue of *Acinetobacter baumannii* capsule depolymerases. Data release 1.7 (2026-12-22) contains 41 experimental records, 92 published predictions and 93 references. Predictions are counted separately from activity reports.

Open `index.html` for the interactive overview or use `#catalog` for the table. The overview supports direct search, keyboard selection and eight interactive structure views. Drag a structure or use the arrow keys to rotate it. Use 0 to reset. The views use the same simplified coordinates as the directory.

Choose **EN** for the English interface. The English catalogue retains the original sources and identifiers. Some review notes and exported fields are in Chinese. Use **/** to focus search. The site honours reduced-motion preferences.

- The catalogue and evidence tables use different counting units. There are 47 evidence rows for 41 experimental records.
- The **Cite** page provides plain text, BibTeX and RIS. Each record also has a stable link and a citation.
- The **Downloads** page includes a bilingual field key for the evidence and bibliography files.
- **Version history** offers compact indexes for releases 1.0–1.7. The [fixed data snapshot](https://github.com/xthua/AbDepo/blob/5755565476cc70ec15425317e5c3d816b5919e6c/data.js) identifies the source for version 1.7.

## AlphaFold DB cross-references

The optional `afdb.js` index supplements the v1.7 catalogue. It leaves the base JSON, experimental evidence, PDB coordinates and literature structure annotations unchanged. [Downloads](https://xthua.github.io/AbDepo/#downloads) provides a [92-row review](./afdb.csv) and a [74-row list of unresolved links](./afdb-gaps.csv). Both exports are available in English and Chinese.

The review linked 18 records to 15 distinct public models. Five records share one identical full-length sequence and one model. One record links to two models. The collection contains 12 [BFVD](https://doi.org/10.1093/nar/gkae1119) entries and three Google DeepMind entries hosted by [AlphaFold DB](https://alphafold.ebi.ac.uk/). The links open the external record. No structure files are redistributed here.

Published protein accessions were reconciled against source metadata, current and archived UniProt identifiers and [UniParc](https://www.ebi.ac.uk/training/online/courses/uniprot-quick-tour/the-uniprot-databases/uniparc/). Model IDs and full-length identity were checked against AlphaFold DB metadata. Shared sequences retain their original catalogue records. A source conflict is excluded. No match by name, homology or phage alone qualifies for a link. Model versions are record revisions. Predictions do not establish enzyme activity, substrate specificity or experimental structure.

Of the 74 remaining records, 57 had no verified full-length match in this review, nine lacked an archive mapping for comparison, six lacked a unique protein identification, one had conflicting source metadata and one needs a service retry. These results describe the search and may change as external indexes are updated.

## AlphaFold Server monomers and 3D viewer

The [monomer index](https://xthua.github.io/AbDepo/#afserver) links 79 monomer predictions to 90 existing records. Each SEQ appears once. Several ABP identifiers can share that result. The SEQ006 entry reuses a monomer prediction with an identical full-length sequence and copy count. Search by SEQ or ABP in the catalogue, or use the index to export one row per prediction in English or Chinese.

The summaries were reviewed on 2026-12-30 (SEQ001–059) and 2026-12-31 (SEQ060–079) using the batch mapping, the submitted input details and AlphaFold Server history. SEQ073 represents the submitted partial sequence. The input lengths and copy counts refer to the submitted constructs. Reported pTM values retain the precision displayed for the top-ranked model. No scores were recalculated. Original ZIP files, job requests and private result links are excluded from publication. The separate [summary dataset](./afserver-data.js) leaves the v1.7 literature catalogue and AlphaFold DB audit unchanged. These predictions cannot establish biological assembly, enzyme activity or substrate specificity.

The [model browser](https://xthua.github.io/AbDepo/#afserver?seq=SEQ001) uses a rotatable, interpolated Cα trace coloured by the Cα pLDDT of each residue. Use the arrow keys to rotate, plus and minus to zoom and 0 to reset. The viewer reads full-atom mmCIF exports. Public downloads are shown only for models with a verified file and SHA-256 in the index. The catalogue preview and record dialog display models as soon as their files are indexed. Unpublished records explicitly show their coordinate status. Drop a matching ZIP or an exported CIF in the record dialog to preview it. A local preview stays in memory only in the current tab until reload and does not imply publication. The [local preparation and 3D preview tool](https://xthua.github.io/AbDepo/prepare.html) checks the top-ranked monomer in the original ZIP and exports atom records and confidence values with a usage notice. It runs in memory without uploading the source files.

**Non-commercial use only. The models and summaries are subject to the [AlphaFold Server Output Terms of Use](https://alphafoldserver.com/output-terms).** See the [usage notice](./Legally%20Binding%20Terms%20of%20Use.txt).

Method reference · Abramson J et al. [Accurate structure of biomolecular interactions with AlphaFold 3](https://doi.org/10.1038/s41586-024-07487-w). Nature (2024).

## Citation

AbDepo. *Acinetobacter baumannii* Capsule Depolymerase Database [database]. Version 1.7. 2026-12-22. https://xthua.github.io/AbDepo/

Include the access date and cite the original publications for individual findings. This release does not specify a general open licence. External content retains the terms of the respective sources.

## Corrections

Use [GitHub Issues](https://github.com/xthua/AbDepo/issues) to suggest a paper or report a correction. Include the relevant public identifiers. Do not post patient information, private documents or unpublished data.
