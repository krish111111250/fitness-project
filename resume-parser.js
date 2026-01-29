// Resume Parser using PDF.js and Natural Language Processing
class ResumeParser {
    constructor() {
        this.pdfjs = window.pdfjsLib;
        this.pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
    }

    async parseResume(file) {
        try {
            const text = await this.extractText(file);
            const parsedData = this.analyzeText(text);
            return parsedData;
        } catch (error) {
            console.error('Error parsing resume:', error);
            throw error;
        }
    }

    async extractText(file) {
        if (file.type === 'application/pdf') {
            return await this.extractPdfText(file);
        } else if (file.type.includes('word')) {
            return await this.extractDocText(file);
        } else {
            throw new Error('Unsupported file format. Please upload a PDF or Word document.');
        }
    }

    async extractPdfText(file) {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await this.pdfjs.getDocument({ data: arrayBuffer }).promise;
            let fullText = '';

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ');
                fullText += pageText + ' ';
            }

            return fullText;
        } catch (error) {
            console.error('Error extracting PDF text:', error);
            throw error;
        }
    }

    async extractDocText(file) {
        // For demo purposes, we'll use a simplified approach
        const reader = new FileReader();

        return new Promise((resolve, reject) => {
            reader.onload = function (e) {
                const text = e.target.result;
                resolve(text);
            };

            reader.onerror = function (error) {
                reject(error);
            };

            reader.readAsText(file);
        });
    }

    analyzeText(text) {
        // Initialize parsed data structure
        const parsedData = {
            personalInfo: {
                name: '',
                email: '',
                phone: ''
            },
            education: [],
            skills: [],
            experience: []
        };

        // Extract personal information
        parsedData.personalInfo.name = this.extractName(text);
        parsedData.personalInfo.email = this.extractEmail(text);
        parsedData.personalInfo.phone = this.extractPhone(text);

        // Extract education
        parsedData.education = this.extractEducation(text);

        // Extract skills
        parsedData.skills = this.extractSkills(text);

        // Extract experience
        parsedData.experience = this.extractExperience(text);

        return parsedData;
    }

    extractName(text) {
        // Simple name extraction - look for patterns at the beginning of the resume
        const lines = text.split('\n');

        // Try to find a name at the top of the resume
        for (let i = 0; i < Math.min(10, lines.length); i++) {
            const line = lines[i].trim();

            // Skip empty lines and lines that are too long or too short
            if (line.length < 3 || line.length > 40) continue;

            // Skip lines that look like contact info
            if (line.includes('@') || line.includes('http') || /\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/.test(line)) continue;

            // Skip lines with common headers
            const headers = ['resume', 'curriculum', 'vitae', 'cv'];
            if (headers.some(header => line.toLowerCase().includes(header))) continue;

            // If we get here, this might be a name
            return line;
        }

        return 'Name Not Found';
    }

    extractEmail(text) {
        const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
        const match = text.match(emailRegex);
        return match ? match[0] : 'Email Not Found';
    }

    extractPhone(text) {
        // Look for phone number patterns
        const phoneRegex = /(\+\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/;
        const match = text.match(phoneRegex);
        return match ? match[0] : 'Phone Not Found';
    }

    extractEducation(text) {
        const education = [];
        const educationKeywords = ['education', 'university', 'college', 'bachelor', 'master', 'phd', 'degree', 'diploma'];

        // Split text into paragraphs
        const paragraphs = text.split('\n\n');

        for (const paragraph of paragraphs) {
            // Check if paragraph contains education keywords
            if (educationKeywords.some(keyword => paragraph.toLowerCase().includes(keyword))) {
                // Clean up the paragraph
                const cleanParagraph = paragraph.replace(/\n/g, ' ').trim();

                if (cleanParagraph.length > 10) {
                    education.push(cleanParagraph);
                }
            }
        }

        // If no education found, try a different approach with lines
        if (education.length === 0) {
            const lines = text.split('\n');
            let inEducationSection = false;

            for (const line of lines) {
                const cleanLine = line.trim();

                // Check if this line starts an education section
                if (educationKeywords.some(keyword => cleanLine.toLowerCase().includes(keyword))) {
                    inEducationSection = true;
                }

                // If we're in an education section and line is meaningful, add it
                if (inEducationSection && cleanLine.length > 10 &&
                    !cleanLine.toLowerCase().includes('experience') &&
                    !cleanLine.toLowerCase().includes('skills')) {
                    education.push(cleanLine);
                }

                // Check if we're leaving the education section
                if (inEducationSection &&
                    (cleanLine.toLowerCase().includes('experience') ||
                        cleanLine.toLowerCase().includes('skills'))) {
                    inEducationSection = false;
                }
            }
        }

        return education.length > 0 ? education : ['Education Not Found'];
    }

    extractSkills(text) {
        const commonSkills = [
            // Programming Languages
            'javascript', 'python', 'java', 'c++', 'c#', 'ruby', 'php', 'swift', 'kotlin', 'go',
            'typescript', 'scala', 'perl', 'r', 'matlab', 'bash', 'sql',

            // Web Development
            'html', 'css', 'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'spring',
            'asp.net', 'jquery', 'bootstrap', 'tailwind', 'sass', 'webpack',

            // Mobile Development
            'android', 'ios', 'react native', 'flutter', 'xamarin', 'ionic',

            // Databases
            'mysql', 'postgresql', 'mongodb', 'sqlite', 'oracle', 'sql server', 'redis', 'firebase',

            // DevOps & Cloud
            'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'github actions',
            'terraform', 'ansible',

            // Data Science & ML
            'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras', 'scikit-learn',
            'pandas', 'numpy', 'matplotlib', 'tableau', 'power bi', 'hadoop',
            'spark', 'nlp', 'computer vision',

            // Soft Skills
            'leadership', 'communication', 'teamwork', 'problem solving', 'critical thinking',
            'time management', 'project management', 'agile', 'scrum'
        ];

        const foundSkills = [];
        const lowerText = text.toLowerCase();

        for (const skill of commonSkills) {
            let userHasSkill = false;

            // For alphanumeric skills (e.g., 'java', 'go', 'r'), use word boundaries
            // to avoid partial matches (e.g., 'go' in 'google', 'r' in 'word', 'java' in 'javascript')
            if (/^[a-z0-9\s]+$/i.test(skill)) {
                // Escape regex special characters just in case, though alphanumeric shouldn't have any
                const escapedSkill = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
                const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
                userHasSkill = regex.test(text);
            } else {
                // For skills with special characters (e.g., 'c++', 'c#', 'node.js'), 
                // fall back to simple inclusion check as \b doesn't work well with symbols
                userHasSkill = lowerText.includes(skill);
            }

            if (userHasSkill) {
                // Capitalize first letter of each word
                const formattedSkill = skill.replace(/\b\w/g, c => c.toUpperCase());
                foundSkills.push(formattedSkill);
            }
        }

        return foundSkills.length > 0 ? foundSkills : ['Skills Not Found'];
    }

    extractExperience(text) {
        const experience = [];
        const experienceKeywords = ['experience', 'work', 'employment', 'job', 'career'];

        // Split text into paragraphs
        const paragraphs = text.split('\n\n');

        for (const paragraph of paragraphs) {
            // Check if paragraph contains experience keywords
            if (experienceKeywords.some(keyword => paragraph.toLowerCase().includes(keyword))) {
                // Clean up the paragraph
                const cleanParagraph = paragraph.replace(/\n/g, ' ').trim();

                if (cleanParagraph.length > 10) {
                    experience.push(cleanParagraph);
                }
            }
        }

        // If no experience found, try a different approach with lines
        if (experience.length === 0) {
            const lines = text.split('\n');
            let inExperienceSection = false;
            let currentExperience = '';

            for (const line of lines) {
                const cleanLine = line.trim();

                // Check if this line starts an experience section
                if (experienceKeywords.some(keyword => cleanLine.toLowerCase().includes(keyword))) {
                    inExperienceSection = true;
                }

                // If we're in an experience section and line is meaningful, add it
                if (inExperienceSection && cleanLine.length > 0) {
                    currentExperience += cleanLine + ' ';
                }

                // Check if we're leaving the experience section
                if (inExperienceSection &&
                    (cleanLine.toLowerCase().includes('education') ||
                        cleanLine.toLowerCase().includes('skills'))) {
                    inExperienceSection = false;
                    if (currentExperience.trim().length > 10) {
                        experience.push(currentExperience.trim());
                    }
                    currentExperience = '';
                }
            }

            // Add the last experience if we have one
            if (currentExperience.trim().length > 10) {
                experience.push(currentExperience.trim());
            }
        }

        return experience.length > 0 ? experience : ['Experience Not Found'];
    }
}